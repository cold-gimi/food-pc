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
  rejectReason?: string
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

export function getRefundDetail(id: number) {
  return request.get<RefundItem>(`/api/refund/${id}`)
}

export function createRefund(data: Partial<RefundItem>) {
  return request.post('/api/refund', data)
}

export function updateRefund(id: number, data: Partial<RefundItem>) {
  return request.put(`/api/refund/${id}`, data)
}

export function deleteRefund(id: number) {
  return request.delete(`/api/refund/${id}`)
}
