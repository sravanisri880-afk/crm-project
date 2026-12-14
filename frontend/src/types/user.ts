export interface UserListItem {
  id: string;
  _id: string;
  userCode: string;
  name: string;
  firstName: string;
  lastName: string;
  designation: string;
  email: string;
  phone: string;
  role: string;
  roleName: string;
  status: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  activeUsers: number;
}

export interface UserListResult {
  users: UserListItem[];
  total: number;
  page: number;
  limit: number;
  stats: UserStats;
}

export interface UserCreateResult {
  user: UserListItem;
  emailSent: boolean;
  temporaryPassword?: string;
}
