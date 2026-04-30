import request from '@/utils/request'

export interface FinanceOverview {
  todayRevenue: number
  weekRevenue: number
  monthRevenue: number
  totalRevenue: number
  todayOrders: number
  weekOrders: number
  monthOrders: number
  totalOrders: number
}

export function getFinanceOverview() {
  return request.get<FinanceOverview>('/api/finance/overview')
}
