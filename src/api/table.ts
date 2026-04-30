import request from '@/utils/request'

export interface TableItem {
  id: number
  tableNo: number
  capacity: number
  status: 'available' | 'occupied' | 'reserved'
  area: string
  description: string
  createdAt: string
}

export interface TableListParams {
  page?: number
  pageSize?: number
  status?: string
  area?: string
}

export interface TableListResponse {
  list: TableItem[]
  total: number
  page: number
  pageSize: number
}

export function getTableList(params?: TableListParams) {
  return request.get<TableListResponse>('/api/table/list', { params })
}

export function getTableDetail(id: number) {
  return request.get<TableItem>(`/api/table/${id}`)
}

export function createTable(data: Partial<TableItem>) {
  return request.post('/api/table', data)
}

export function updateTable(id: number, data: Partial<TableItem>) {
  return request.put(`/api/table/${id}`, data)
}

export function deleteTable(id: number) {
  return request.delete(`/api/table/${id}`)
}
