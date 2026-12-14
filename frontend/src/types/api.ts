export interface ApiErrorResponse {
  success: false;
  message: string;
  statusCode: number;
}

export interface HealthResponse {
  success: true;
  message: string;
  database: 'connected' | 'disconnected' | 'connecting' | 'disconnecting';
  environment: string;
  timestamp: string;
}
