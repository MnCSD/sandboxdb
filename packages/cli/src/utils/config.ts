import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import type { CLIConfig, ProjectConfig } from '@sandboxdb/types';

const CONFIG_DIR = join(homedir(), '.sandboxdb');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');
const CREDENTIALS_FILE = join(CONFIG_DIR, 'credentials.json');
const PROJECT_CONFIG_FILE = '.sandboxdbrc';

const DEFAULT_CONFIG: CLIConfig = {
  apiUrl: 'http://localhost:3001/api',
  defaultMaskingProfile: 'pii-defaults',
  defaultOutputFormat: 'duckdb',
  verboseLogging: false,
};

interface Credentials {
  apiKey?: string;
  currentUser?: string;
  expiresAt?: string;
}

export class ConfigManager {
  private globalConfig: CLIConfig;
  private projectConfig: ProjectConfig | null = null;
  private credentials: Credentials = {};

  constructor() {
    this.ensureConfigDir();
    this.globalConfig = this.loadGlobalConfig();
    this.projectConfig = this.loadProjectConfig();
    this.credentials = this.loadCredentials();
  }

  private ensureConfigDir(): void {
    if (!existsSync(CONFIG_DIR)) {
      mkdirSync(CONFIG_DIR, { recursive: true });
    }
  }

  private loadGlobalConfig(): CLIConfig {
    if (!existsSync(CONFIG_FILE)) {
      this.saveGlobalConfig(DEFAULT_CONFIG);
      return DEFAULT_CONFIG;
    }

    try {
      const content = readFileSync(CONFIG_FILE, 'utf-8');
      return { ...DEFAULT_CONFIG, ...JSON.parse(content) };
    } catch (error) {
      console.warn('Failed to load config, using defaults');
      return DEFAULT_CONFIG;
    }
  }

  private loadProjectConfig(): ProjectConfig | null {
    if (!existsSync(PROJECT_CONFIG_FILE)) {
      return null;
    }

    try {
      const content = readFileSync(PROJECT_CONFIG_FILE, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.warn('Failed to load project config');
      return null;
    }
  }

  private loadCredentials(): Credentials {
    if (!existsSync(CREDENTIALS_FILE)) {
      return {};
    }

    try {
      const content = readFileSync(CREDENTIALS_FILE, 'utf-8');
      const creds = JSON.parse(content);

      // Check if token is expired
      if (creds.expiresAt && new Date(creds.expiresAt) < new Date()) {
        // Token expired, clear credentials
        this.saveCredentials({});
        return {};
      }

      return creds;
    } catch (error) {
      console.warn('Failed to load credentials');
      return {};
    }
  }

  private saveGlobalConfig(config: CLIConfig): void {
    try {
      writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
    } catch (error) {
      console.error('Failed to save config:', error);
    }
  }

  private saveCredentials(credentials: Credentials): void {
    try {
      writeFileSync(CREDENTIALS_FILE, JSON.stringify(credentials, null, 2), { mode: 0o600 });
    } catch (error) {
      console.error('Failed to save credentials:', error);
    }
  }

  get<K extends keyof CLIConfig>(key: K): CLIConfig[K] {
    return this.globalConfig[key];
  }

  set<K extends keyof CLIConfig>(key: K, value: CLIConfig[K]): void {
    this.globalConfig[key] = value;
    this.saveGlobalConfig(this.globalConfig);
  }

  getProjectConfig(): ProjectConfig | null {
    return this.projectConfig;
  }

  getApiUrl(): string {
    return this.globalConfig.apiUrl;
  }

  getApiKey(): string | undefined {
    return this.credentials.apiKey;
  }

  getCurrentUser(): string | undefined {
    return this.credentials.currentUser;
  }

  setApiKey(apiKey: string, user?: string): void {
    // Decode JWT to get expiration (simple approach for demo)
    let expiresAt: string | undefined;
    try {
      const payload = JSON.parse(Buffer.from(apiKey.split('.')[1], 'base64').toString());
      if (payload.exp) {
        expiresAt = new Date(payload.exp * 1000).toISOString();
      }
    } catch (error) {
      // Ignore JWT decode errors, just store without expiration
    }

    this.credentials = {
      apiKey,
      currentUser: user,
      expiresAt,
    };
    this.saveCredentials(this.credentials);
  }

  isLoggedIn(): boolean {
    return !!this.credentials.apiKey && !this.isTokenExpired();
  }

  private isTokenExpired(): boolean {
    if (!this.credentials.expiresAt) {
      return false; // No expiration info, assume valid
    }
    return new Date(this.credentials.expiresAt) < new Date();
  }

  logout(): void {
    this.credentials = {};
    this.saveCredentials(this.credentials);
  }

  // Backward compatibility
  set currentUser(value: string | undefined) {
    this.credentials.currentUser = value;
    this.saveCredentials(this.credentials);
  }

  get currentUser(): string | undefined {
    return this.credentials.currentUser;
  }
}