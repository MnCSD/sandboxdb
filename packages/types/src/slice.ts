export interface SliceManifest {
  source: string;
  filters: Record<string, any>;
  limits: Record<string, number>;
  maskingProfile: string;
  tables: Record<string, number>;
  createdAt: string;
  hash: string;
  includeRelated: boolean;
  outputFormat: 'duckdb' | 'sqlite' | 'parquet' | 'csv';
}

export interface SliceInfo {
  id: string;
  name: string;
  sourceId: string;
  manifest: SliceManifest;
  filePath: string;
  fileSize: number;
  status: 'pending' | 'extracting' | 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
  error?: string;
}

export interface ExtractionJob {
  id: string;
  sliceId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  totalRows: number;
  processedRows: number;
  currentTable?: string;
  error?: string;
  startedAt?: Date;
  completedAt?: Date;
}

export interface MaskingProfile {
  name: string;
  description: string;
  rules: MaskingRule[];
}

export interface MaskingRule {
  columnPattern: string;
  maskingType: 'email' | 'name' | 'phone' | 'ssn' | 'credit_card' | 'address' | 'custom';
  customFunction?: string;
  preserveFormat?: boolean;
}