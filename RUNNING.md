# Running the Project Copilot Extension

## Development Setup

1. **Open in VS Code**: Open the `project-copilot-extension` folder in VS Code.

2. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

3. **Compile the Extension**:
   ```bash
   npm run compile
   ```

4. **Launch Extension Development Host**:
   - Press `F5` or go to Run & Debug panel
   - Select "Launch Extension" configuration
   - This opens a new Extension Development Host window

## Testing the Extension

1. **In the Extension Development Host window**:
   - Open the Command Palette (`Ctrl+Shift+P`)
   - Type "Project Copilot" to see available commands

2. **Enable Activity Capture**:
   - Run "Project Copilot: Start Capture"
   - The status bar should show "$(robot) Capturing"

3. **View the Sidebar**:
   - Open the Explorer panel
   - Look for "Project Copilot" section
   - Click to expand and see current status

4. **Test Commands**:
   - Try editing files, saving, etc.
   - Run "Project Copilot: Analyze Now" (may fail without AI setup)
   - Check logs with "Project Copilot: Open Logs"

## Packaging for Distribution

1. **Install vsce** (VS Code Extension Manager):
   ```bash
   npm install -g @vscode/vsce
   ```

2. **Package the Extension**:
   ```bash
   vsce package
   ```
   This creates a `.vsix` file.

3. **Install the .vsix**:
   - In VS Code: Extensions → Install from VSIX...
   - Select the generated .vsix file

## Configuration

The extension uses VS Code settings. Configure in `settings.json`:

```json
{
  "projectCopilot.capture.enabled": true,
  "projectCopilot.ai.endpointUrl": "https://api.openai.com/v1/chat/completions",
  "projectCopilot.ai.apiKey": "your-key-here",
  "projectCopilot.privacy.localOnlyMode": true
}
```

## Project Manifest

Create `.project-copilot.json` in your workspace root:

```json
{
  "serverStartCommand": "npm run dev",
  "serverHealthUrl": "http://localhost:3000/health",
  "taskAliases": {
    "build": "npm run build"
  }
}
```

## Troubleshooting

- **Extension not loading**: Check the Debug Console for errors
- **Commands not appearing**: Restart VS Code or reload window
- **AI not working**: Check API key and endpoint settings
- **No activity logging**: Ensure capture is enabled and privacy settings allow it

## Architecture Summary

- **Entry Point**: `src/extension.ts` - bootstraps all services
- **Services**: Modular architecture with clear separation of concerns
- **UI**: Tree view sidebar and status bar integration
- **Storage**: Local JSONL logs with configurable retention
- **Privacy**: Configurable filtering and redaction
- **AI**: Provider abstraction for different AI services

The extension is designed to be production-ready with proper error handling, logging, and user controls.