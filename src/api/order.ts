import request from '@/utils/request'

export interface OrderItem {
  id: number
  orderNo: string
  totalAmount: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded'
  customerName: string
  customerPhone: string
  tableNo: number
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  createdAt: string
}

export interface OrderListParams {
  page?: number
  pageSize?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
}

export interface OrderListResponse {
  list: OrderItem[]
  total: number
  page: number
  pageSize: number
}

export function getOrderList(params?: OrderListParams) {
  return request.get<OrderListResponse>('/api/order/list', { params })
}
