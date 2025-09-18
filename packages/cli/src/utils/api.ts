import fetch from 'node-fetch';
import type { ApiResponse } from '@sandboxdb/types';
import { ConfigManager } from './config';

export class ApiClient {
  private config: ConfigManager;

  constructor() {
    this.config = new ConfigManager();
  }

  private async request<T>(
    endpoint: string,
    options: {
      method?: string;
      body?: any;
      headers?: Record<string, string>;
    } = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.config.getApiUrl()}${endpoint}`;
    const apiKey = this.config.getApiKey();

    const headers: Record<string, string> = {
      ...options.headers,
    };

    // Only set Content-Type if we have a body
    if (options.body) {
      headers['Content-Type'] = 'application/json';
    }

    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`;
    }

    try {
      const response = await fetch(url, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });

      const data = await response.json() as ApiResponse<T>;

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint);
  }

  async post<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'POST', body });
  }

  async put<T>(endpoint: string, body?: any): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'PUT', body });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  isAuthenticated(): boolean {
    return this.config.isLoggedIn();
  }
}