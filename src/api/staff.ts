import request from '@/utils/request'

export interface StaffItem {
  id: number
  name: string
  gender: 'male' | 'female'
  phone: string
  role: 'manager' | 'waiter' | 'chef' | 'cashier'
  status: number
  avatar: string
  email: string
  address: string
  entryDate: string
  createdAt: string
}

export interface StaffListParams {
  page?: number
  pageSize?: number
  keyword?: string
  role?: string
  status?: number
}

export interface StaffListResponse {
  list: StaffItem[]
  total: number
  page: number
  pageSize: number
}

export function getStaffList(params?: StaffListParams) {
  return request.get<StaffListResponse>('/api/staff/list', { params })
}

export function getStaffDetail(id: number) {
  return request.get<StaffItem>(`/api/staff/${id}`)
}

export function createStaff(data: Partial<StaffItem>) {
  return request.post('/api/staff', data)
}

export function updateStaff(id: number, data: Partial<StaffItem>) {
  return request.put(`/api/staff/${id}`, data)
}

export function deleteStaff(id: number) {
  return request.delete(`/api/staff/${id}`)
}
