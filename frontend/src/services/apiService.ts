import axios, { AxiosResponse } from 'axios';
import { 
  AttackType, 
  AttackStatus, 
  SystemInfo, 
  MonitoringStats, 
  AttackFormData,
  ApiResponse 
} from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

class ApiService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Health check
  async healthCheck(): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.get('/health');
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // System information
  async getSystemInfo(): Promise<SystemInfo> {
    try {
      const response: AxiosResponse<SystemInfo> = await this.api.get('/system/info');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Attack types
  async getAttackTypes(): Promise<AttackType[]> {
    try {
      const response: AxiosResponse<AttackType[]> = await this.api.get('/attack-types');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Start attack
  async startAttack(attackData: AttackFormData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/attacks/start', attackData);
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Stop attack
  async stopAttack(attackId: string): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post(`/attacks/stop/${attackId}`);
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Get attack status
  async getAttackStatus(attackId?: string): Promise<AttackStatus | Record<string, AttackStatus>> {
    try {
      const url = attackId ? `/attacks/status?attack_id=${attackId}` : '/attacks/status';
      const response: AxiosResponse<AttackStatus | Record<string, AttackStatus>> = await this.api.get(url);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get monitoring statistics
  async getMonitoringStats(): Promise<MonitoringStats> {
    try {
      const response: AxiosResponse<MonitoringStats> = await this.api.get('/monitoring/stats');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Error handling
  private handleError(error: any): ApiResponse {
    if (error.response) {
      // Server responded with error status
      return {
        success: false,
        error: error.response.data?.error || `HTTP ${error.response.status}: ${error.response.statusText}`,
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        success: false,
        error: 'No response from server. Please check your connection.',
      };
    } else {
      // Something else happened
      return {
        success: false,
        error: error.message || 'An unexpected error occurred',
      };
    }
  }

  // Update base URL
  updateBaseUrl(newUrl: string) {
    this.api.defaults.baseURL = newUrl;
  }

  // Get current base URL
  getBaseUrl(): string {
    return this.api.defaults.baseURL || '';
  }
}

export const apiService = new ApiService();
