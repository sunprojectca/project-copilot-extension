# Project Copilot

A VS Code extension that observes your development workflow, captures activity patterns, and provides AI-powered recommendations to improve productivity and reduce friction.

## Features

- **Project-Aware Analysis**: Automatically detects your project's technology stack and tools
- **Privacy-First Logging**: Captures workflow events with configurable privacy controls
- **AI Recommendations**: Periodic analysis using configurable AI providers for workflow improvements
- **Visual Dashboard**: Sidebar view showing current status, activity summary, and recommendations
- **Server Management**: Built-in support for project server controls (start/stop/restart/health checks)
- **Export & History**: Export activity logs and manage retention

## Installation

### From Source

1. Clone this repository
2. Run `npm install`
3. Press `F5` to launch Extension Development Host
4. The extension will be loaded in the new window

### Packaging

1. Run `npm run compile`
2. Run `npx vsce package` to create a `.vsix` file
3. Install the `.vsix` file in VS Code

## Configuration

### AI Provider Setup

Configure your AI provider in VS Code settings:

```json
{
  "projectCopilot.ai.endpointUrl": "https://api.openai.com/v1/chat/completions",
  "projectCopilot.ai.modelName": "gpt-4",
  "projectCopilot.ai.apiKey": "your-api-key-here"
}
```

### Privacy Settings

Control what data is captured and shared:

```json
{
  "projectCopilot.privacy.allowCodeSnippets": false,
  "projectCopilot.privacy.allowFileNames": true,
  "projectCopilot.privacy.allowTerminalCommands": false,
  "projectCopilot.privacy.allowAIUpload": false,
  "projectCopilot.privacy.localOnlyMode": true
}
```

### Capture Settings

```json
{
  "projectCopilot.capture.enabled": false,
  "projectCopilot.capture.uploadIntervalMinutes": 60,
  "projectCopilot.capture.maxEventsPerBatch": 1000
}
```

## Usage

1. **Enable Capture**: Use the "Start Capture" button in the sidebar or command palette
2. **Monitor Activity**: View real-time status in the sidebar and status bar
3. **Get Recommendations**: Click "Analyze Now" or wait for periodic analysis
4. **Manage Server**: Use server control buttons (requires project manifest)

## Project Manifest

Create a `.project-copilot.json` file in your workspace root:

```json
{
  "serverStartCommand": "npm run dev",
  "serverStopCommand": "pkill -f 'npm run dev'",
  "serverHealthUrl": "http://localhost:3000/health",
  "taskAliases": {
    "build": "npm run build",
    "test": "npm test"
  },
  "ignoredFolders": ["node_modules", "dist"],
  "preferredPrompts": ["Focus on performance optimizations"]
}
```

## Privacy & Security

- **Opt-in Only**: Activity capture is disabled by default
- **Data Redaction**: Secrets, tokens, and sensitive data are automatically redacted
- **Local Storage**: All data stored locally by default
- **Configurable Sharing**: Control what data is sent to AI providers
- **No External Tracking**: Extension only communicates with configured AI endpoints

## Architecture

### Core Services

- **ProjectDetector**: Identifies project type and stack
- **ActivityLogger**: Captures VS Code events and user actions
- **Summarizer**: Processes events into workflow patterns
- **PrivacyFilter**: Redacts sensitive information
- **StorageService**: Manages local data persistence
- **AIProvider**: Handles AI API communication
- **RecommendationService**: Processes AI responses

### UI Components

- **Sidebar View**: Main dashboard with project info and controls
- **Status Bar Item**: Quick status indicator
- **Commands**: All user actions and controls

## Development

### Building

```bash
npm install
npm run compile
```

### Testing

```bash
npm run test
```

### Debugging

1. Open in VS Code
2. Press `F5` to start debugging
3. Extension loads in Extension Development Host

## Roadmap

- [ ] Webview dashboard with charts and detailed analytics
- [ ] Support for additional AI providers (Ollama, local models)
- [ ] Advanced pattern recognition for workflow automation
- [ ] Integration with VS Code tasks and launch configurations
- [ ] Recommendation feedback and learning system
- [ ] Multi-workspace support
- [ ] Plugin system for custom detectors and providers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details