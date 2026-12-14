export interface AttendanceListItem {
  id: string;
  _id: string;
  code: string;
  employee: string;
  employeeId: string;
  employeeCode: string;
  date: string;
  in: string;
  out: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceStats {
  presentToday: number;
  totalToday: number;
  presentTodayLabel: string;
}

export interface AttendanceListResult {
  attendance: AttendanceListItem[];
  total: number;
  page: number;
  limit: number;
  stats: AttendanceStats;
}
