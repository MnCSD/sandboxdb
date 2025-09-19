interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  plan: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DatabaseSource {
  id: string;
  name: string;
  type: 'postgres' | 'mysql';
  connectionUrl: string;
  isReadOnly: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateSourceRequest {
  name: string;
  type: 'postgres' | 'mysql';
  connectionUrl: string;
  isReadOnly?: boolean;
}

interface DatabasePlan {
  database: string;
  totalTables: number;
  totalRows: number;
  estimatedSize: string;
  tables: TableInfo[];
}

interface TableInfo {
  name: string;
  schema?: string;
  rowCount: number;
  estimatedSize?: string;
  columns: ColumnInfo[];
}

interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

    // Load token from localStorage on client side
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('sandboxdb_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`,
        };
      }

      return {
        success: true,
        data: data.data || data,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }

  // Authentication methods
  async login(credentials: LoginRequest): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    if (response.success && response.data?.token) {
      this.setToken(response.data.token);
    }

    return response;
  }

  async register(userData: RegisterRequest): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.success && response.data?.token) {
      this.setToken(response.data.token);
    }

    return response;
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.request<User>('/auth/me');
  }

  logout(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sandboxdb_token');
    }
  }

  private setToken(token: string): void {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('sandboxdb_token', token);
    }
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  // Source management methods
  sources = {
    list: async (): Promise<ApiResponse<DatabaseSource[]>> => {
      return this.request<DatabaseSource[]>('/sources');
    },

    add: async (sourceData: CreateSourceRequest): Promise<ApiResponse<DatabaseSource>> => {
      return this.request<DatabaseSource>('/sources', {
        method: 'POST',
        body: JSON.stringify(sourceData),
      });
    },

    delete: async (sourceId: string): Promise<ApiResponse<void>> => {
      return this.request<void>(`/sources/${sourceId}`, {
        method: 'DELETE',
      });
    },

    test: async (sourceId: string): Promise<ApiResponse<{ success: boolean; message: string; details?: any }>> => {
      return this.request<{ success: boolean; message: string; details?: any }>(`/sources/${sourceId}/test`, {
        method: 'POST',
      });
    },

    plan: async (sourceId: string): Promise<ApiResponse<{
      source: { id: string; name: string; type: string };
      plan: DatabasePlan;
    }>> => {
      return this.request<{
        source: { id: string; name: string; type: string };
        plan: DatabasePlan;
      }>(`/sources/${sourceId}/plan`);
    }
  };
}

export const api = new ApiClient();
export type {
  User,
  DatabaseSource,
  CreateSourceRequest,
  DatabasePlan,
  TableInfo,
  ColumnInfo,
  ApiResponse
};