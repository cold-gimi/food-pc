import request from '@/utils/request'

export interface Role {
  id: number
  name: string
  code: string
  description: string
  color: string
  isSystem: boolean
  status: number
  memberCount: number
  menuCount: number
  buttonCount: number
  createdAt: string
}

export interface Permission {
  id: number
  name: string
  code: string
  type: 'menu' | 'button'
  parentId: number | null
  path: string
  icon: string
  sort: number
  children?: Permission[]
}

export interface RolePermission {
  roleId: number
  menuIds: number[]
  buttonIds: number[]
}

export interface RoleMember {
  id: number
  name: string
  phone: string
  roleId: number
  avatar: string
  status: number
}

export interface RoleListParams {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface RoleListResponse {
  list: Role[]
  total: number
  page: number
  pageSize: number
}

export interface PermissionStats {
  totalRoles: number
  totalMenus: number
  totalButtons: number
  activeStaff: number
}

export function getRoleList(params?: RoleListParams) {
  return request.get<RoleListResponse>('/api/role/list', { params })
}

export function getRoleDetail(id: number) {
  return request.get<Role>(`/api/role/${id}`)
}

export function createRole(data: Partial<Role>) {
  return request.post('/api/role', data)
}

export function updateRole(id: number, data: Partial<Role>) {
  return request.put(`/api/role/${id}`, data)
}

export function deleteRole(id: number) {
  return request.delete(`/api/role/${id}`)
}

export function getPermissionTree() {
  return request.get<Permission[]>('/api/permission/tree')
}

export function getRolePermissions(roleId: number) {
  return request.get<RolePermission>(`/api/role/${roleId}/permissions`)
}

export function updateRolePermissions(roleId: number, data: RolePermission) {
  return request.put(`/api/role/${roleId}/permissions`, data)
}

export function getRoleMembers(roleId: number) {
  return request.get<RoleMember[]>(`/api/role/${roleId}/members`)
}

export function addRoleMembers(roleId: number, memberIds: number[]) {
  return request.post(`/api/role/${roleId}/members`, { memberIds })
}

export function removeRoleMember(roleId: number, memberId: number) {
  return request.delete(`/api/role/${roleId}/members/${memberId}`)
}

export function getPermissionStats() {
  return request.get<PermissionStats>('/api/permission/stats')
}

export function getAvailableMembers(params?: { keyword?: string }) {
  return request.get<RoleMember[]>('/api/role/members/available', { params })
}
