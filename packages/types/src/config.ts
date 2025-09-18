export interface CLIConfig {
  apiUrl: string;
  apiKey?: string;
  currentUser?: string;
  defaultMaskingProfile: string;
  defaultOutputFormat: 'duckdb' | 'sqlite';
  verboseLogging: boolean;
}

export interface ProjectConfig {
  defaultSource?: string;
  defaultTables?: string[];
  defaultFilters?: Record<string, any>;
  defaultLimits?: Record<string, number>;
  maskingProfile?: string;
  outputDir?: string;
}

export interface ServerConfig {
  port: number;
  database: {
    url: string;
    maxConnections: number;
  };
  redis: {
    url: string;
  };
  storage: {
    provider: 's3' | 'local';
    bucket?: string;
    region?: string;
    accessKeyId?: string;
    secretAccessKey?: string;
    localPath?: string;
  };
  auth: {
    jwtSecret: string;
    sessionTTL: number; // hours
    apiKeyTTL: number; // days
  };
  sandboxes: {
    postgresHost: string;
    postgresPort: number;
    postgresUser: string;
    postgresPassword: string;
    maxTTL: number; // hours
    cleanupInterval: number; // minutes
  };
  limits: {
    maxFileSize: number; // bytes
    maxRowsPerTable: number;
    maxSandboxesPerUser: number;
    queryTimeout: number; // seconds
  };
}