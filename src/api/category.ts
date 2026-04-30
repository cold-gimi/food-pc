import request from '@/utils/request'

export interface CategoryItem {
  id: number
  name: string
  sort: number
  status: number
  createdAt: string
}

export function getCategoryList() {
  return request.get<CategoryItem[]>('/api/category/list')
}
