import { AuthResponse, UserProfile, Address, ApiError } from '../types/auth';

const API_BASE = '/api/v1';

class ApiService {
  private accessToken: string | null = null;
  private refreshTokenValue: string | null = null;

  constructor() {
    this.accessToken = localStorage.getItem('rentora_access_token');
    this.refreshTokenValue = localStorage.getItem('rentora_refresh_token');
  }

  setTokens(accessToken: string, refreshToken: string) {
    this.accessToken = accessToken;
    this.refreshTokenValue = refreshToken;
    localStorage.setItem('rentora_access_token', accessToken);
    localStorage.setItem('rentora_refresh_token', refreshToken);
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshTokenValue = null;
    localStorage.removeItem('rentora_access_token');
    localStorage.removeItem('rentora_refresh_token');
  }

  getAccessToken() {
    return this.accessToken;
  }

  getRefreshToken() {
    return this.refreshTokenValue;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE}${endpoint}`;
    const headers = new Headers(options.headers || {});

    if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (this.accessToken) {
      headers.set('Authorization', `Bearer ${this.accessToken}`);
    }

    let response = await fetch(url, {
      ...options,
      headers,
    });

    // Handle token expiration & automatic refresh
    if (response.status === 401 && this.refreshTokenValue && !endpoint.includes('/auth/')) {
      const refreshed = await this.tryRefreshToken();
      if (refreshed) {
        headers.set('Authorization', `Bearer ${this.accessToken}`);
        response = await fetch(url, {
          ...options,
          headers,
        });
      }
    }

    if (!response.ok) {
      let errorData: ApiError;
      try {
        errorData = await response.json();
      } catch {
        errorData = {
          code: `HTTP_${response.status}`,
          message: response.statusText || 'An error occurred during the request',
        };
      }
      throw errorData;
    }

    return response.json();
  }

  private async tryRefreshToken(): Promise<boolean> {
    if (!this.refreshTokenValue) return false;
    try {
      const response = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: this.refreshTokenValue }),
      });

      if (response.ok) {
        const data: AuthResponse = await response.json();
        this.setTokens(data.accessToken, data.refreshToken);
        return true;
      } else {
        this.clearTokens();
        return false;
      }
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Auth Endpoints
  async register(data: { name: string; email: string; password: string; phone?: string; role?: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async login(data: { email: string; password: string }): Promise<AuthResponse> {
    const res = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  async logout(): Promise<void> {
    this.clearTokens();
  }

  // User Endpoints
  async getProfile(): Promise<UserProfile> {
    return this.request<UserProfile>('/users/me');
  }

  async updateProfile(data: { name: string; phone?: string }): Promise<UserProfile> {
    return this.request<UserProfile>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async addAddress(data: Omit<Address, 'addressId'>): Promise<Address> {
    return this.request<Address>('/users/me/addresses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getAddresses(): Promise<Address[]> {
    return this.request<Address[]>('/users/me/addresses');
  }
}

export const api = new ApiService();
