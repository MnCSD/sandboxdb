export interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  role: 'admin' | 'user';
  plan: 'free' | 'pro' | 'team';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface UserSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface ApiKey {
  id: string;
  userId: string;
  name: string;
  keyHash: string;
  lastFour: string;
  permissions: string[];
  expiresAt?: Date;
  lastUsedAt?: Date;
  createdAt: Date;
  isActive: boolean;
}

export interface UserQuota {
  userId: string;
  plan: 'free' | 'pro' | 'team';
  maxSources: number;
  maxSlicesPerMonth: number;
  maxStorageGB: number;
  maxSandboxes: number;
  maxSandboxTTL: number; // hours
  currentSources: number;
  currentSlicesThisMonth: number;
  currentStorageGB: number;
  currentSandboxes: number;
}