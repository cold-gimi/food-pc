import request from '@/utils/request'

export interface MenuItem {
  id: number
  path: string
  title: string
  icon: string
  sort: number
  status: number
  parentId: number | null
  children?: MenuItem[]
  createdAt: string
}

export interface MenuListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
}

export interface MenuListResponse {
  list: MenuItem[]
  total: number
  page: number
  pageSize: number
}

export function getMenuList(params?: MenuListParams) {
  return request.get<MenuListResponse>('/api/menu/list', { params })
}

export function getMenuTree() {
  return request.get<MenuItem[]>('/api/menu/tree')
}

export function getMenuDetail(id: number) {
  return request.get<MenuItem>(`/api/menu/${id}`)
}

export function createMenu(data: Partial<MenuItem>) {
  return request.post('/api/menu', data)
}

export function updateMenu(id: number, data: Partial<MenuItem>) {
  return request.put(`/api/menu/${id}`, data)
}

export function deleteMenu(id: number) {
  return request.delete(`/api/menu/${id}`)
}
