import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, CancelTokenSource, InternalAxiosRequestConfig } from 'axios'

interface RequestConfig extends AxiosRequestConfig {
  showLoading?: boolean
  showError?: boolean
}

interface ResponseData<T = any> {
  code: number
  data: T
  message: string
}

class HttpRequest {
  private instance: AxiosInstance
  private pendingRequests: Map<string, CancelTokenSource> = new Map()

  constructor(config: AxiosRequestConfig) {
    this.instance = axios.create(config)
    this.setupInterceptors()
  }

  private generateRequestKey(config: AxiosRequestConfig): string {
    const { method, url, params, data } = config
    return `${method}-${url}-${JSON.stringify(params)}-${JSON.stringify(data)}`
  }

  private setupInterceptors(): void {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('token')
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
        config.headers['Content-Type'] = 'application/json'

        const requestKey = this.generateRequestKey(config)
        if (this.pendingRequests.has(requestKey)) {
          const cancelToken = this.pendingRequests.get(requestKey)
          cancelToken?.cancel('Request canceled due to duplicate request')
        }
        const source = axios.CancelToken.source()
        config.cancelToken = source.token
        this.pendingRequests.set(requestKey, source)

        return config
      },
      (error) => {
        return Promise.reject(error)
      }
    )

    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        const requestKey = this.generateRequestKey(response.config)
        this.pendingRequests.delete(requestKey)

        const { data } = response
        if (data.code === 200) {
          return data
        } else {
          return Promise.reject(data)
        }
      },
      (error) => {
        if (error.config) {
          const requestKey = this.generateRequestKey(error.config)
          this.pendingRequests.delete(requestKey)
        }

        let errorMessage = '请求失败'
        if (error.response) {
          switch (error.response.status) {
            case 400:
              errorMessage = '请求参数错误'
              break
            case 401:
              errorMessage = '未授权，请重新登录'
              localStorage.removeItem('token')
              localStorage.removeItem('isLoggedIn')
              window.location.href = '/login'
              break
            case 403:
              errorMessage = '拒绝访问'
              break
            case 404:
              errorMessage = '请求地址不存在'
              break
            case 500:
              errorMessage = '服务器内部错误'
              break
            case 502:
              errorMessage = '网关错误'
              break
            case 503:
              errorMessage = '服务不可用'
              break
            case 504:
              errorMessage = '网关超时'
              break
            default:
              errorMessage = `请求失败，状态码：${error.response.status}`
          }
        } else if (error.message.includes('timeout')) {
          errorMessage = '请求超时'
        } else if (axios.isCancel(error)) {
          return Promise.reject(error)
        } else {
          errorMessage = error.message || '网络错误'
        }

        return Promise.reject({ ...error, message: errorMessage })
      }
    )
  }

  public request<T = any>(config: RequestConfig): Promise<ResponseData<T>> {
    return this.instance.request(config)
  }

  public get<T = any>(url: string, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>({ ...config, method: 'GET', url })
  }

  public post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>({ ...config, method: 'POST', url, data })
  }

  public put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>({ ...config, method: 'PUT', url, data })
  }

  public delete<T = any>(url: string, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>({ ...config, method: 'DELETE', url })
  }

  public cancelAllRequests(): void {
    this.pendingRequests.forEach((source) => {
      source.cancel('Request canceled by user')
    })
    this.pendingRequests.clear()
  }
}

const request = new HttpRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  withCredentials: true
})

export default request
