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
      const response: AxiosResponse<ApiResponse> = await this.api.get('/');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // System info
  async getSystemInfo(): Promise<ApiResponse<SystemInfo>> {
    try {
      const response: AxiosResponse<ApiResponse<SystemInfo>> = await this.api.get('/api/system-info');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Attack types
  async getAttackTypes(): Promise<ApiResponse<AttackType[]>> {
    try {
      const response: AxiosResponse<ApiResponse<AttackType[]>> = await this.api.get('/api/attack-types');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Start attack
  async startAttack(attackData: AttackFormData): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.post('/api/attacks', attackData);
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Stop attack
  async stopAttack(attackId: string): Promise<ApiResponse> {
    try {
      const response: AxiosResponse<ApiResponse> = await this.api.delete(`/api/attacks/${attackId}`);
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Get attack status
  async getAttackStatus(attackId: string): Promise<ApiResponse<AttackStatus>> {
    try {
      const response: AxiosResponse<ApiResponse<AttackStatus>> = await this.api.get(`/api/attacks/${attackId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // List all attacks - This method was missing!
  async listAttacks(): Promise<ApiResponse<AttackStatus[]>> {
    try {
      const response: AxiosResponse<ApiResponse<AttackStatus[]>> = await this.api.get('/api/attacks');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get monitoring statistics
  async getMonitoringStats(): Promise<ApiResponse<MonitoringStats>> {
    try {
      const response: AxiosResponse<ApiResponse<MonitoringStats>> = await this.api.get('/api/monitoring/stats');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getActiveAttacks(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.api.get('/api/attacks/active');
      return response.data;
    } catch (error) {
      console.error('Error getting active attacks:', error);
      throw error;
    }
  }

  async getAllLogs(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.api.get('/logs');
      return response.data;
    } catch (error) {
      console.error('Error getting all logs:', error);
      throw error;
    }
  }

  async getAttackLogs(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.api.get('/logs');
      return response.data;
    } catch (error) {
      console.error('Error getting attack logs:', error);
      throw error;
    }
  }

  async getAttackHistory(): Promise<ApiResponse<any[]>> {
    try {
      const response = await this.api.get('/api/attacks/history');
      return response.data;
    } catch (error) {
      console.error('Error getting attack history:', error);
      throw error;
    }
  }

  async getAttackDetails(attackId: string): Promise<ApiResponse<any>> {
    try {
      const response = await this.api.get(`/api/attacks/history/${attackId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting attack details:', error);
      throw error;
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
}

export const apiService = new ApiService();
