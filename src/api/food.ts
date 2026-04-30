import request from '@/utils/request'

export interface FoodItem {
  id: number
  name: string
  price: number
  category: number
  status: number
  stock: number
  description: string
  image: string
  createdAt: string
}

export interface FoodListParams {
  page?: number
  pageSize?: number
  keyword?: string
  category?: number
  status?: number
}

export interface FoodListResponse {
  list: FoodItem[]
  total: number
  page: number
  pageSize: number
}

export function getFoodList(params?: FoodListParams) {
  return request.get<FoodListResponse>('/api/food/list', { params })
}

export function getFoodDetail(id: number) {
  return request.get<FoodItem>(`/api/food/${id}`)
}

export function createFood(data: Partial<FoodItem>) {
  return request.post('/api/food', data)
}

export function updateFood(id: number, data: Partial<FoodItem>) {
  return request.put(`/api/food/${id}`, data)
}

export function deleteFood(id: number) {
  return request.delete(`/api/food/${id}`)
}
