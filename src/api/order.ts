import request from '@/utils/request'

export interface OrderItem {
  id: number
  orderNo: string
  totalAmount: number
  discountAmount?: number
  payAmount?: number
  status: 'pending' | 'processing' | 'completed' | 'cancelled' | 'refunded'
  customerName: string
  customerPhone: string
  tableNo: number
  guestCount?: number
  payType?: 'wechat' | 'alipay' | 'cash' | 'member'
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
  remark?: string
  createdAt: string
}

export interface OrderListParams {
  page?: number
  pageSize?: number
  status?: string
  keyword?: string
  startDate?: string
  endDate?: string
  customerName?: string
  customerPhone?: string
  tableNo?: string
  minAmount?: number
  maxAmount?: number
  payType?: string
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

export function exportOrderList(params?: OrderListParams) {
  return request.get('/api/order/export', { params, responseType: 'blob' })
}
