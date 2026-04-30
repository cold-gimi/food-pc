import request from '@/utils/request'

export interface MemberItem {
  id: number
  name: string
  phone: string
  level: 'normal' | 'vip' | 'svip'
  balance: number
  points: number
  totalConsumption: number
  orderCount: number
  status: number
  avatar: string
  email?: string
  address?: string
  createdAt: string
}

export interface MemberListParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: number
  level?: string
}

export interface MemberListResponse {
  list: MemberItem[]
  total: number
  page: number
  pageSize: number
}

export interface MemberStats {
  totalMembers: number
  newMembersThisMonth: number
  totalConsumption: number
  totalSavings: number
  normalMembers: number
  vipMembers: number
  svipMembers: number
}

export function getMemberList(params?: MemberListParams) {
  return request.get<MemberListResponse>('/api/member/list', { params })
}

export function getMemberDetail(id: number) {
  return request.get<MemberItem>(`/api/member/${id}`)
}

export function getMemberStats() {
  return request.get<MemberStats>('/api/member/stats')
}

export function createMember(data: Partial<MemberItem>) {
  return request.post('/api/member', data)
}

export function updateMember(id: number, data: Partial<MemberItem>) {
  return request.put(`/api/member/${id}`, data)
}

export function deleteMember(id: number) {
  return request.delete(`/api/member/${id}`)
}

export function batchImportMembers(data: Partial<MemberItem>[]) {
  return request.post('/api/member/batch-import', { members: data })
}
