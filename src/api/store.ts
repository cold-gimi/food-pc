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

export function getStoreList() {
  return request.get<StoreItem[]>('/api/store/list')
}
