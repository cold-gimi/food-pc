import request from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface UserInfo {
  id: number
  name: string
  avatar: string
  role: string
  email?: string
  phone?: string
}

export interface LoginResponse {
  token: string
  userInfo: UserInfo
}

export function login(params: LoginParams) {
  return request.post<LoginResponse>('/api/login', params)
}

export function getUserInfo() {
  return request.get<UserInfo>('/api/user/info')
}

export function logout() {
  localStorage.removeItem('token')
  localStorage.removeItem('isLoggedIn')
}
