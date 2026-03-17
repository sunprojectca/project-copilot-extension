import * as vscode from 'vscode';
import { ProjectDetector } from './services/projectDetector';
import { ActivityLogger } from './services/activityLogger';
import { StorageService } from './services/storageService';
import { PrivacyFilter } from './services/privacyFilter';
import { AIProviderFactory } from './services/aiProvider';
import { RecommendationService } from './services/recommendationService';
import { SidebarViewProvider } from './ui/sidebarViewProvider';
import { StatusBarItem } from './ui/statusBarItem';
import { registerCommands } from './commands';
import { ProjectProfile, ExtensionState } from './types';

let projectProfile: ProjectProfile | undefined;
let activityLogger: ActivityLogger;
let storage: StorageService;
let recommendationService: RecommendationService;
let sidebarProvider: SidebarViewProvider;
let statusBar: StatusBarItem;
let analysisTimer: NodeJS.Timeout | undefined;

export async function activate(context: vscode.ExtensionContext) {
    console.log('Project Copilot extension is now active!');

    // Initialize services
    storage = new StorageService(context);
    activityLogger = new ActivityLogger(storage);
    statusBar = new StatusBarItem();

    // Detect project
    if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
        const workspaceFolder = vscode.workspace.workspaceFolders[0];
        if (workspaceFolder) {
            const detector = new ProjectDetector(workspaceFolder);
            projectProfile = await detector.detectProject();
        }
    }

    // Initialize AI provider and recommendation service
    try {
        const aiProvider = await AIProviderFactory.createProvider();
        recommendationService = new RecommendationService(aiProvider);
    } catch (error) {
        console.warn('AI provider initialization failed:', error);
        // Continue without AI features
    }

    // Initialize UI
    sidebarProvider = new SidebarViewProvider();
    if (projectProfile) {
        sidebarProvider.updateProjectProfile(projectProfile);
    }

    // Register sidebar view
    vscode.window.registerTreeDataProvider('projectCopilotSidebar', sidebarProvider);

    // Register commands
    registerCommands(context, activityLogger, storage, recommendationService, sidebarProvider, statusBar, projectProfile);

    // Load and display current state
    const currentState = await storage.getState();
    statusBar.updateState(currentState);
    sidebarProvider.updateExtensionState(currentState);

    // Start capture if enabled
    if (currentState.captureEnabled) {
        activityLogger.startCapture();
    }

    // Set up periodic analysis
    setupPeriodicAnalysis();

    // Set up daily cleanup
    setupDailyCleanup();

    // Update today's event count periodically
    updateTodaysEventCount();

    context.subscriptions.push(activityLogger, statusBar);
}

export function deactivate() {
    if (analysisTimer) {
        clearInterval(analysisTimer);
    }
    activityLogger?.stopCapture();
}

async function setupPeriodicAnalysis() {
    const config = vscode.workspace.getConfiguration('projectCopilot.capture');
    const intervalMinutes = config.get<number>('uploadIntervalMinutes', 60);

    if (intervalMinutes > 0) {
        analysisTimer = setInterval(async () => {
            const state = await storage.getState();
            if (state.captureEnabled && !state.aiUploadPaused) {
                try {
                    await vscode.commands.executeCommand('projectCopilot.analyzeNow');
                } catch (error) {
                    console.error('Periodic analysis failed:', error);
                }
            }
        }, intervalMinutes * 60 * 1000);
    }
}

async function setupDailyCleanup() {
    // Clean up old logs daily
    const config = vscode.workspace.getConfiguration('projectCopilot.storage');
    const retentionDays = config.get<number>('retentionDays', 30);

    setInterval(async () => {
        try {
            await storage.clearOldEvents(retentionDays);
        } catch (error) {
            console.error('Daily cleanup failed:', error);
        }
    }, 24 * 60 * 60 * 1000); // Daily
}

async function updateTodaysEventCount() {
    setInterval(async () => {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const events = await storage.getEvents(today.getTime());
            const state = await storage.getState();
            state.totalEventsToday = events.length;
            await storage.setState(state);
            sidebarProvider.updateExtensionState(state);
        } catch (error) {
            console.error('Event count update failed:', error);
        }
    }, 5 * 60 * 1000); // Every 5 minutes
}