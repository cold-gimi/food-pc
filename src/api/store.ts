import request from '@/utils/request'

export interface StoreItem {
  id: number
  name: string
  address: string
  phone: string
  status: number
  tableCount: number
  staffCount: number
  createdAt: string
}

export interface StoreListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
}

export interface StoreListResponse {
  list: StoreItem[]
  total: number
  page: number
  pageSize: number
}

export function getStoreList(params?: StoreListParams) {
  return request.get<StoreListResponse>('/api/store/list', { params })
}

export function getStoreDetail(id: number) {
  return request.get<StoreItem>(`/api/store/${id}`)
}

export function createStore(data: Partial<StoreItem>) {
  return request.post('/api/store', data)
}

export function updateStore(id: number, data: Partial<StoreItem>) {
  return request.put(`/api/store/${id}`, data)
}

export function deleteStore(id: number) {
  return request.delete(`/api/store/${id}`)
}
