import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { ProjectProfile } from '../types';

export class ProjectDetector {
    private workspaceFolder: vscode.WorkspaceFolder;

    constructor(workspaceFolder: vscode.WorkspaceFolder) {
        this.workspaceFolder = workspaceFolder;
    }

    async detectProject(): Promise<ProjectProfile> {
        const rootPath = this.workspaceFolder.uri.fsPath;
        const workspaceName = this.workspaceFolder.name;

        const stack: string[] = [];
        const tools: string[] = [];

        // Check for marker files
        const hasPackageJson = await this.fileExists(path.join(rootPath, 'package.json'));
        const hasTsConfig = await this.fileExists(path.join(rootPath, 'tsconfig.json'));
        const hasSvelteConfig = await this.checkSvelteConfig(rootPath);
        const hasViteConfig = await this.checkViteConfig(rootPath);
        const hasCMakeLists = await this.fileExists(path.join(rootPath, 'CMakeLists.txt'));
        const hasDotNetSolution = await this.checkDotNetFiles(rootPath);
        const hasDockerCompose = await this.checkDockerCompose(rootPath);
        const hasRedisConfig = await this.checkRedisConfig(rootPath);
        const hasEnvFiles = await this.checkEnvFiles(rootPath);
        const hasVscodeSettings = await this.fileExists(path.join(rootPath, '.vscode', 'settings.json'));

        // Determine stack
        if (hasPackageJson) {
            stack.push('Node.js');
            tools.push('npm', 'yarn', 'pnpm');
        }
        if (hasTsConfig) {
            stack.push('TypeScript');
        }
        if (hasSvelteConfig) {
            stack.push('Svelte');
        }
        if (hasViteConfig) {
            stack.push('Vite');
        }
        if (hasCMakeLists) {
            stack.push('CMake');
            tools.push('cmake', 'make', 'ninja');
        }
        if (hasDotNetSolution) {
            stack.push('.NET');
            tools.push('dotnet');
        }
        if (hasDockerCompose) {
            stack.push('Docker');
            tools.push('docker', 'docker-compose');
        }
        if (hasRedisConfig) {
            stack.push('Redis');
        }
        if (hasEnvFiles) {
            tools.push('dotenv');
        }

        return {
            workspaceName,
            rootPath,
            stack,
            tools,
            hasPackageJson,
            hasTsConfig,
            hasSvelteConfig,
            hasViteConfig,
            hasCMakeLists,
            hasDotNetSolution,
            hasDockerCompose,
            hasRedisConfig,
            hasEnvFiles,
            hasVscodeSettings
        };
    }

    private async fileExists(filePath: string): Promise<boolean> {
        try {
            await fs.promises.access(filePath);
            return true;
        } catch {
            return false;
        }
    }

    private async checkSvelteConfig(rootPath: string): Promise<boolean> {
        const patterns = ['svelte.config.js', 'svelte.config.ts', 'svelte.config.cjs', 'svelte.config.mjs'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }

    private async checkViteConfig(rootPath: string): Promise<boolean> {
        const patterns = ['vite.config.js', 'vite.config.ts', 'vite.config.cjs', 'vite.config.mjs'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }

    private async checkDotNetFiles(rootPath: string): Promise<boolean> {
        const files = await fs.promises.readdir(rootPath);
        return files.some((file: string) => file.endsWith('.sln') || file.endsWith('.csproj'));
    }

    private async checkDockerCompose(rootPath: string): Promise<boolean> {
        const patterns = ['docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }

    private async checkRedisConfig(rootPath: string): Promise<boolean> {
        const patterns = ['redis.conf', 'redis-data/dump.rdb'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }

    private async checkEnvFiles(rootPath: string): Promise<boolean> {
        const patterns = ['.env', '.env.local', '.env.development', '.env.production'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
}