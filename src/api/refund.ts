import request from '@/utils/request'

export interface RefundItem {
  id: number
  refundNo: string
  orderNo: string
  refundAmount: number
  status: 'pending' | 'approved' | 'rejected' | 'completed'
  reason: string
  customerName: string
  customerPhone: string
  createdAt: string
  handledAt: string
}

export interface RefundListParams {
  page?: number
  pageSize?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface RefundListResponse {
  list: RefundItem[]
  total: number
  page: number
  pageSize: number
}

export function getRefundList(params?: RefundListParams) {
  return request.get<RefundListResponse>('/api/refund/list', { params })
}
