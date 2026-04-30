import request from '@/utils/request'

export interface CategoryItem {
  id: number
  name: string
  description: string
  sort: number
  status: number
  createdAt: string
}

export interface CategoryListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
}

export interface CategoryListResponse {
  list: CategoryItem[]
  total: number
  page: number
  pageSize: number
}

export function getCategoryList(params?: CategoryListParams) {
  return request.get<CategoryListResponse>('/api/category/list', { params })
}

export function getCategoryDetail(id: number) {
  return request.get<CategoryItem>(`/api/category/${id}`)
}

export function createCategory(data: Partial<CategoryItem>) {
  return request.post('/api/category', data)
}

export function updateCategory(id: number, data: Partial<CategoryItem>) {
  return request.put(`/api/category/${id}`, data)
}

export function deleteCategory(id: number) {
  return request.delete(`/api/category/${id}`)
}
