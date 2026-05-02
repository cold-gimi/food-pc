import request from '@/utils/request'

export interface PromotionItem {
  id: number
  name: string
  type: 'discount' | 'full_reduction' | 'buy_one_get_one' | 'gift'
  activityType: string
  status: number
  startTime: string
  endTime: string
  totalQuantity: number
  usedQuantity: number
  description: string
  icon: string
  backgroundColor: string
  createdAt: string
}

export interface PromotionListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  type?: string
}

export interface PromotionListResponse {
  list: PromotionItem[]
  total: number
  page: number
  pageSize: number
}

export function getPromotionList(params?: PromotionListParams) {
  return request.get<PromotionListResponse>('/api/promotion/list', { params })
}

export function getPromotionDetail(id: number) {
  return request.get<PromotionItem>(`/api/promotion/${id}`)
}

export function createPromotion(data: Partial<PromotionItem>) {
  return request.post('/api/promotion', data)
}

export function updatePromotion(id: number, data: Partial<PromotionItem>) {
  return request.put(`/api/promotion/${id}`, data)
}

export function deletePromotion(id: number) {
  return request.delete(`/api/promotion/${id}`)
}
