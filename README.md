# Project Copilot Extension

This VS Code extension observes your development workflow, captures activity patterns, and provides AI-powered recommendations to improve productivity and reduce friction.

## What It Does

- **Workflow Observation**: Monitors your coding activities, file edits, and terminal commands to understand your development patterns.
- **Activity Capture**: Logs events with privacy controls, allowing you to opt-in to data collection.
- **AI-Powered Analysis**: Uses configurable AI providers (like OpenAI) to analyze your workflow and suggest improvements.
- **Productivity Recommendations**: Provides periodic insights on how to optimize your coding process, reduce repetitive tasks, and improve efficiency.
- **Visual Dashboard**: Offers a sidebar view in VS Code showing current status, activity summaries, and actionable recommendations.
- **Server Management**: Includes built-in controls for starting, stopping, and monitoring project servers.
- **Export & History**: Allows exporting activity logs and managing data retention.

## Key Features

- Project-aware analysis that detects your technology stack
- Privacy-first approach with configurable data sharing
- Local storage by default with optional AI integration
- Support for multiple AI providers
- Real-time status monitoring

## Privacy & Security

- Activity capture is disabled by default (opt-in only)
- Automatic redaction of sensitive data like secrets and tokens
- Configurable privacy settings to control what data is captured and shared
- No external tracking; only communicates with configured AI endpoints

This extension helps developers identify bottlenecks in their workflow and receive personalized suggestions to enhance their productivity.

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