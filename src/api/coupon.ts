import request from '@/utils/request'

export interface CouponItem {
  id: number
  name: string
  type: 'full_reduction' | 'discount' | 'voucher'
  value: number
  condition?: number
  totalQuantity: number
  usedQuantity: number
  startTime: string
  endTime: string
  status: number
  description: string
  createdAt: string
}

export interface CouponListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  type?: string
}

export interface CouponListResponse {
  list: CouponItem[]
  total: number
  page: number
  pageSize: number
}

export interface CouponStats {
  totalIssued: number
  totalUsed: number
  totalDiscount: number
  usageRate: number
}

export function getCouponList(params?: CouponListParams) {
  return request.get<CouponListResponse>('/api/coupon/list', { params })
}

export function getCouponDetail(id: number) {
  return request.get<CouponItem>(`/api/coupon/${id}`)
}

export function getCouponStats() {
  return request.get<CouponStats>('/api/coupon/stats')
}

export function createCoupon(data: Partial<CouponItem> & { quantity: number }) {
  return request.post('/api/coupon', data)
}

export function updateCoupon(id: number, data: Partial<CouponItem>) {
  return request.put(`/api/coupon/${id}`, data)
}

export function deleteCoupon(id: number) {
  return request.delete(`/api/coupon/${id}`)
}
