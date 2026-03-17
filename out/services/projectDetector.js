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
exports.ProjectDetector = void 0;
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class ProjectDetector {
    constructor(workspaceFolder) {
        this.workspaceFolder = workspaceFolder;
    }
    async detectProject() {
        const rootPath = this.workspaceFolder.uri.fsPath;
        const workspaceName = this.workspaceFolder.name;
        const stack = [];
        const tools = [];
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
    async fileExists(filePath) {
        try {
            await fs.promises.access(filePath);
            return true;
        }
        catch {
            return false;
        }
    }
    async checkSvelteConfig(rootPath) {
        const patterns = ['svelte.config.js', 'svelte.config.ts', 'svelte.config.cjs', 'svelte.config.mjs'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
    async checkViteConfig(rootPath) {
        const patterns = ['vite.config.js', 'vite.config.ts', 'vite.config.cjs', 'vite.config.mjs'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
    async checkDotNetFiles(rootPath) {
        const files = await fs.promises.readdir(rootPath);
        return files.some((file) => file.endsWith('.sln') || file.endsWith('.csproj'));
    }
    async checkDockerCompose(rootPath) {
        const patterns = ['docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
    async checkRedisConfig(rootPath) {
        const patterns = ['redis.conf', 'redis-data/dump.rdb'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
    async checkEnvFiles(rootPath) {
        const patterns = ['.env', '.env.local', '.env.development', '.env.production'];
        for (const pattern of patterns) {
            if (await this.fileExists(path.join(rootPath, pattern))) {
                return true;
            }
        }
        return false;
    }
}
exports.ProjectDetector = ProjectDetector;
//# sourceMappingURL=projectDetector.js.map