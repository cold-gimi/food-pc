import request from '@/utils/request'

export interface DashboardStats {
  todayOrders: number
  todayRevenue: number
  totalUsers: number
  pendingOrders: number
}

export function getDashboardStats() {
  return request.get<DashboardStats>('/api/dashboard/stats')
}
