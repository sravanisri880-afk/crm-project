export interface AuthUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role?: string;
  department?: string;
  designation?: string;
  status: string;
  emailVerified?: boolean;
  permissions?: string[];
  lastLogin?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthSuccessPayload {
  accessToken: string;
  user: AuthUser;
}

export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}
