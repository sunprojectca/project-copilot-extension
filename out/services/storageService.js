"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class StorageService {
    constructor(context) {
        this.storagePath = path.join(context.globalStorageUri.fsPath, 'activity-logs');
        this.stateFile = path.join(context.globalStorageUri.fsPath, 'extension-state.json');
        this.ensureStorageDir();
    }
    async ensureStorageDir() {
        try {
            await fs.promises.mkdir(this.storagePath, { recursive: true });
        }
        catch (error) {
            console.error('Failed to create storage directory:', error);
        }
    }
    async storeEvent(event) {
        const date = new Date(event.timestamp);
        const fileName = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}.jsonl`;
        const filePath = path.join(this.storagePath, fileName);
        try {
            const line = JSON.stringify(event) + '\n';
            await fs.promises.appendFile(filePath, line, 'utf8');
        }
        catch (error) {
            console.error('Failed to store event:', error);
        }
    }
    async getEvents(since, limit = 1000) {
        const events = [];
        const files = await this.getLogFiles();
        for (const file of files) {
            try {
                const content = await fs.promises.readFile(file, 'utf8');
                const lines = content.trim().split('\n');
                for (const line of lines) {
                    if (line.trim()) {
                        const event = JSON.parse(line);
                        if (event.timestamp >= since) {
                            events.push(event);
                            if (events.length >= limit)
                                break;
                        }
                    }
                }
            }
            catch (error) {
                console.error('Failed to read log file:', file, error);
            }
            if (events.length >= limit)
                break;
        }
        return events.sort((a, b) => a.timestamp - b.timestamp);
    }
    async clearOldEvents(retentionDays) {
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
                            }
                            catch (error) {
                                console.error('Failed to delete old log file:', file, error);
                            }
                        }
                    }
                }
            }
        }
    }
    async exportHistory() {
        const events = await this.getEvents(0, 10000); // Last 10000 events
        return JSON.stringify(events, null, 2);
    }
    async clearHistory() {
        const files = await this.getLogFiles();
        for (const file of files) {
            try {
                await fs.promises.unlink(file);
            }
            catch (error) {
                console.error('Failed to delete log file:', file, error);
            }
        }
    }
    async getState() {
        try {
            const content = await fs.promises.readFile(this.stateFile, 'utf8');
            return JSON.parse(content);
        }
        catch {
            return {
                captureEnabled: false,
                aiUploadPaused: false,
                totalEventsToday: 0
            };
        }
    }
    async setState(state) {
        const currentState = await this.getState();
        const newState = { ...currentState, ...state };
        try {
            await fs.promises.writeFile(this.stateFile, JSON.stringify(newState, null, 2));
        }
        catch (error) {
            console.error('Failed to save extension state:', error);
        }
    }
    async getLogFiles() {
        try {
            const files = await fs.promises.readdir(this.storagePath);
            return files
                .filter((file) => file.endsWith('.jsonl'))
                .map((file) => path.join(this.storagePath, file))
                .sort()
                .reverse(); // Newest first
        }
        catch {
            return [];
        }
    }
}
exports.StorageService = StorageService;
//# sourceMappingURL=storageService.js.map