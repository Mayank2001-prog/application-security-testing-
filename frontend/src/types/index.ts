// Attack Types
export interface AttackType {
  id: string;
  name: string;
  description: string;
  parameters: AttackParameter[];
  category?: string;
}

export interface AttackParameter {
  name: string;
  type: 'int' | 'float' | 'bool' | 'boolean' | 'select' | 'text' | 'string';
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
  results?: AttackResults;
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
  requests_sent?: number;
  successful_requests?: number;
  failed_requests?: number;
  response_times?: number[];
  status_codes?: Record<string, number>;
  target_responses?: Array<{
    status: number;
    response_time: number;
    content_length: string;
    server: string;
    timestamp: number;
  }>;
  attack_progress?: number;
  start_time?: number;
  end_time?: number;
  duration?: number;
  packets_per_second?: number;
  bytes_per_second?: number;
  requests_per_second?: number;
  success_rate?: number;
  errors: string[];
  // Web application specific stats
  payloads_tested?: number;
  successful_injections?: number;
  vulnerable_parameters?: string[];
  attempts?: number;
  successful_logins?: any[];
  injections_tested?: number;
}

// Attack Results for Web Application Testing
export interface AttackResults {
  // XSS Results
  xss_vulnerabilities?: XSSVulnerability[];
  reflected_payloads?: any[];
  stored_payloads?: any[];
  dom_based_findings?: any[];
  
  // SQL Injection Results
  sql_injections?: SQLInjection[];
  successful_injections?: (XSSVulnerability | SQLInjection)[];
  database_type?: string;
  database_version?: string;
  extracted_data?: ExtractedData[];
  
  // Authentication Results
  successful_logins?: any[];
  lockout_bypassed?: number;
  passwords_tested?: number;
  
  // General
  total_tests?: number;
  success_rate?: number;
  severity_summary?: Record<string, number>;
  payloads_tested?: number;
  vulnerable_parameters?: string[];
  attack_duration?: number;
}

export interface XSSVulnerability {
  type: string;
  method: string;
  parameter: string;
  payload: string;
  url: string;
  context?: string;
  severity: string;
  timestamp: number;
  execution_url?: string;
}

export interface SQLInjection {
  type: string;
  method: string;
  parameter: string;
  payload: string;
  url: string;
  severity: string;
  timestamp: number;
  response_snippet?: string;
  database_info?: any;
  status_code?: number;
}

export interface ExtractedData {
  type: string;
  value: string | string[];
  timestamp: number;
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
  attack_id?: string;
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

// Dashboard Data
export interface DashboardData {
  active_attacks: AttackStatus[];
  system_info: SystemInfo;
  monitoring_stats: MonitoringStats;
  recent_vulnerabilities?: (XSSVulnerability | SQLInjection)[];
}

// Debug interfaces
export interface DebugEntry {
  timestamp: string;
  attack_id: string;
  attack_type: string;
  event_type: 'request' | 'response' | 'error' | 'vulnerability' | 'status';
  data: any;
  severity: 'info' | 'warning' | 'error' | 'success';
}

// Color types for Material-UI
export type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
export type AlertSeverity = 'error' | 'warning' | 'info' | 'success';
