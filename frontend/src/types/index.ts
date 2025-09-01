// Attack Types
export interface AttackType {
  id: string;
  name: string;
  description: string;
  parameters: AttackParameter[];
}

export interface AttackParameter {
  name: string;
  type: 'int' | 'float' | 'bool' | 'select';
  default: any;
  min?: number;
  max?: number;
  options?: string[];
  description: string;
}

// Attack Status
export interface AttackStatus {
  id: string;
  type: string;
  target: AttackTarget;
  params: Record<string, any>;
  start_time: string;
  status: 'running' | 'stopped' | 'completed' | 'failed' | 'stopping';
  end_time?: string;
  stats: AttackStats;
  error?: string;
}

export interface AttackTarget {
  host: string;
  port: number;
  path?: string;
  use_ssl?: boolean;
}

export interface AttackStats {
  packets_sent: number;
  bytes_sent: number;
  start_time?: number;
  end_time?: number;
  duration?: number;
  packets_per_second?: number;
  bytes_per_second?: number;
  errors: string[];
}

// System Information
export interface SystemInfo {
  cpu_percent: number;
  memory_percent: number;
  memory_available: number;
  network_interfaces: Record<string, string>;
  timestamp: string;
}

// API Responses
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  attack_id?: string; // Add this for attack responses
}

// Monitoring Data
export interface MonitoringStats {
  global: GlobalStats;
  attacks: Record<string, AttackStats>;
  recent_activity: ActivityEntry[];
  error_summary: Record<string, number>;
  timestamp: string;
}

export interface GlobalStats {
  total_attacks: number;
  active_attacks: number;
  total_packets_sent: number;
  total_bytes_sent: number;
  start_time: number;
  uptime: number;
  avg_packets_per_attack: number;
  avg_bytes_per_attack: number;
}

export interface ActivityEntry {
  timestamp: number;
  attack_id: string;
  packets: number;
  bytes: number;
  error?: string;
}

// Form Data
export interface AttackFormData {
  attack_type: string;
  target: AttackTarget;
  params: Record<string, any>;
}

// Settings
export interface AppSettings {
  server_url: string;
  auto_refresh: boolean;
  refresh_interval: number;
  theme: 'dark' | 'light';
  notifications: boolean;
}
