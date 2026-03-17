import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { ActivityEvent, ExtensionState, StorageService as IStorageService } from '../types';

export class StorageService implements IStorageService {
    private storagePath: string;
    private stateFile: string;

    constructor(context: vscode.ExtensionContext) {
        this.storagePath = path.join(context.globalStorageUri.fsPath, 'activity-logs');
        this.stateFile = path.join(context.globalStorageUri.fsPath, 'extension-state.json');
        this.ensureStorageDir();
    }

    private async ensureStorageDir(): Promise<void> {
        try {
            await fs.promises.mkdir(this.storagePath, { recursive: true });
        } catch (error) {
            console.error('Failed to create storage directory:', error);
        }
    }

    async storeEvent(event: ActivityEvent): Promise<void> {
        const date = new Date(event.timestamp);
        const fileName = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}.jsonl`;
        const filePath = path.join(this.storagePath, fileName);

        try {
            const line = JSON.stringify(event) + '\n';
            await fs.promises.appendFile(filePath, line, 'utf8');
        } catch (error) {
            console.error('Failed to store event:', error);
        }
    }

    async getEvents(since: number, limit = 1000): Promise<ActivityEvent[]> {
        const events: ActivityEvent[] = [];
        const files = await this.getLogFiles();

        for (const file of files) {
            try {
                const content = await fs.promises.readFile(file, 'utf8');
                const lines = content.trim().split('\n');

                for (const line of lines) {
                    if (line.trim()) {
                        const event: ActivityEvent = JSON.parse(line);
                        if (event.timestamp >= since) {
                            events.push(event);
                            if (events.length >= limit) break;
                        }
                    }
                }
            } catch (error) {
                console.error('Failed to read log file:', file, error);
            }

            if (events.length >= limit) break;
        }

        return events.sort((a, b) => a.timestamp - b.timestamp);
    }

    async clearOldEvents(retentionDays: number): Promise<void> {
        const cutoff = Date.now() - (retentionDays * 24 * 60 * 60 * 1000);
        const files = await this.getLogFiles();

        for (const file of files) {
            const fileName = path.basename(file, '.jsonl');
            const parts = fileName.split('-');
            if (parts.length >= 3) {
                const yearStr = parts[0];
                const monthStr = parts[1];
                const dayStr = parts[2];
                if (yearStr && monthStr && dayStr) {
                    const year = parseInt(yearStr, 10);
                    const month = parseInt(monthStr, 10);
                    const day = parseInt(dayStr, 10);
                    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                        const fileDate = new Date(year, month - 1, day).getTime();
                        if (fileDate < cutoff) {
                            try {
                                await fs.promises.unlink(file);
                            } catch (error) {
                                console.error('Failed to delete old log file:', file, error);
                            }
                        }
                    }
                }
            }
        }
    }

    async exportHistory(): Promise<string> {
        const events = await this.getEvents(0, 10000); // Last 10000 events
        return JSON.stringify(events, null, 2);
    }

    async clearHistory(): Promise<void> {
        const files = await this.getLogFiles();
        for (const file of files) {
            try {
                await fs.promises.unlink(file);
            } catch (error) {
                console.error('Failed to delete log file:', file, error);
            }
        }
    }

    async getState(): Promise<ExtensionState> {
        try {
            const content = await fs.promises.readFile(this.stateFile, 'utf8');
            return JSON.parse(content);
        } catch {
            return {
                captureEnabled: false,
                aiUploadPaused: false,
                totalEventsToday: 0
            };
        }
    }

    async setState(state: Partial<ExtensionState>): Promise<void> {
        const currentState = await this.getState();
        const newState = { ...currentState, ...state };

        try {
            await fs.promises.writeFile(this.stateFile, JSON.stringify(newState, null, 2));
        } catch (error) {
            console.error('Failed to save extension state:', error);
        }
    }

    private async getLogFiles(): Promise<string[]> {
        try {
            const files = await fs.promises.readdir(this.storagePath);
            return files
                .filter((file: string) => file.endsWith('.jsonl'))
                .map((file: string) => path.join(this.storagePath, file))
                .sort()
                .reverse(); // Newest first
        } catch {
            return [];
        }
    }
}