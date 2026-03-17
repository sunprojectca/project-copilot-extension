import * as vscode from 'vscode';
import { ActivityLogger } from '../services/activityLogger';
import { StorageService } from '../services/storageService';
import { RecommendationService } from '../services/recommendationService';
import { SidebarViewProvider } from '../ui/sidebarViewProvider';
import { StatusBarItem } from '../ui/statusBarItem';
import { ProjectProfile, ExtensionState } from '../types';

export function registerCommands(
    context: vscode.ExtensionContext,
    activityLogger: ActivityLogger,
    storage: StorageService,
    recommendationService: RecommendationService,
    sidebarProvider: SidebarViewProvider,
    statusBar: StatusBarItem,
    projectProfile?: ProjectProfile
): void {

    // Start Capture
    const startCaptureCommand = vscode.commands.registerCommand('projectCopilot.startCapture', async () => {
        activityLogger.startCapture();
        const state = await storage.getState();
        state.captureEnabled = true;
        await storage.setState(state);
        statusBar.updateState(state);
        sidebarProvider.updateExtensionState(state);
        vscode.window.showInformationMessage('Project Copilot: Activity capture started');
    });

    // Stop Capture
    const stopCaptureCommand = vscode.commands.registerCommand('projectCopilot.stopCapture', async () => {
        activityLogger.stopCapture();
        const state = await storage.getState();
        state.captureEnabled = false;
        await storage.setState(state);
        statusBar.updateState(state);
        sidebarProvider.updateExtensionState(state);
        vscode.window.showInformationMessage('Project Copilot: Activity capture stopped');
    });

    // Analyze Now
    const analyzeNowCommand = vscode.commands.registerCommand('projectCopilot.analyzeNow', async () => {
        try {
            const config = vscode.workspace.getConfiguration('projectCopilot.privacy');
            if (!config.get('allowAIUpload', false)) {
                vscode.window.showErrorMessage('AI upload is disabled. Enable it in settings to analyze workflow.');
                return;
            }

            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: 'Analyzing workflow...',
                cancellable: false
            }, async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
                progress.report({ increment: 0, message: 'Gathering activity data...' });

                const since = Date.now() - (24 * 60 * 60 * 1000); // Last 24 hours
                const events = await storage.getEvents(since, 1000);

                progress.report({ increment: 50, message: 'Summarizing data...' });

                // Import summarizer here to avoid circular dependency
                const { Summarizer } = await import('../services/summarizer');
                const summarizer = new Summarizer();
                const summary = summarizer.summarizeEvents(events, since, Date.now());

                progress.report({ increment: 75, message: 'Getting AI recommendations...' });

                if (projectProfile) {
                    const recommendation = await recommendationService.analyzeWorkflow(summary, projectProfile);
                    sidebarProvider.updateLastRecommendation(recommendation);

                    const state = await storage.getState();
                    state.lastAnalysisTime = Date.now();
                    await storage.setState(state);
                    sidebarProvider.updateExtensionState(state);

                    progress.report({ increment: 100, message: 'Analysis complete!' });

                    // Show summary
                    const summaryText = `Found ${recommendation.frictions.length} frictions and ${recommendation.recommendations.length} recommendations`;
                    vscode.window.showInformationMessage(`Project Copilot: ${summaryText}`);
                }
            });
        } catch (error) {
            vscode.window.showErrorMessage(`Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    });

    // Pause AI Upload
    const pauseAICommand = vscode.commands.registerCommand('projectCopilot.pauseAIUpload', async () => {
        const state = await storage.getState();
        state.aiUploadPaused = !state.aiUploadPaused;
        await storage.setState(state);
        statusBar.updateState(state);
        sidebarProvider.updateExtensionState(state);

        const message = state.aiUploadPaused ? 'AI upload paused' : 'AI upload resumed';
        vscode.window.showInformationMessage(`Project Copilot: ${message}`);
    });

    // Open Logs
    const openLogsCommand = vscode.commands.registerCommand('projectCopilot.openLogs', async () => {
        const logs = await storage.exportHistory();
        const doc = await vscode.workspace.openTextDocument({
            content: logs,
            language: 'json'
        });
        await vscode.window.showTextDocument(doc);
    });

    // Open Settings
    const openSettingsCommand = vscode.commands.registerCommand('projectCopilot.openSettings', () => {
        vscode.commands.executeCommand('workbench.action.openSettings', 'projectCopilot');
    });

    // Server commands (placeholders for now)
    const startServerCommand = vscode.commands.registerCommand('projectCopilot.startServer', () => {
        vscode.window.showInformationMessage('Server start not yet implemented');
    });

    const stopServerCommand = vscode.commands.registerCommand('projectCopilot.stopServer', () => {
        vscode.window.showInformationMessage('Server stop not yet implemented');
    });

    const restartServerCommand = vscode.commands.registerCommand('projectCopilot.restartServer', () => {
        vscode.window.showInformationMessage('Server restart not yet implemented');
    });

    const checkHealthCommand = vscode.commands.registerCommand('projectCopilot.checkHealth', () => {
        vscode.window.showInformationMessage('Health check not yet implemented');
    });

    const tailLogsCommand = vscode.commands.registerCommand('projectCopilot.tailLogs', () => {
        vscode.window.showInformationMessage('Log tailing not yet implemented');
    });

    // History commands
    const exportHistoryCommand = vscode.commands.registerCommand('projectCopilot.exportHistory', async () => {
        const logs = await storage.exportHistory();
        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('project-copilot-history.json'),
            filters: { 'JSON': ['json'] }
        });

        if (uri) {
            const data = new TextEncoder().encode(logs);
            await vscode.workspace.fs.writeFile(uri, data);
            vscode.window.showInformationMessage('History exported successfully');
        }
    });

    const clearHistoryCommand = vscode.commands.registerCommand('projectCopilot.clearHistory', async () => {
        const confirm = await vscode.window.showWarningMessage(
            'Are you sure you want to clear all activity history?',
            { modal: true },
            'Yes'
        );

        if (confirm === 'Yes') {
            await storage.clearHistory();
            const state = await storage.getState();
            state.totalEventsToday = 0;
            await storage.setState(state);
            sidebarProvider.updateExtensionState(state);
            vscode.window.showInformationMessage('History cleared');
        }
    });

    // Register all commands
    context.subscriptions.push(
        startCaptureCommand,
        stopCaptureCommand,
        analyzeNowCommand,
        pauseAICommand,
        openLogsCommand,
        openSettingsCommand,
        startServerCommand,
        stopServerCommand,
        restartServerCommand,
        checkHealthCommand,
        tailLogsCommand,
        exportHistoryCommand,
        clearHistoryCommand
    );
}