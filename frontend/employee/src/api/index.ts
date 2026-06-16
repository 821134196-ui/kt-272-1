import axios, { AxiosInstance, AxiosError } from 'axios'
import { message } from 'antd'
import { useAuthStore } from '../store/useAuthStore'

const api: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
      message.error('登录已过期，请重新登录')
    } else if (error.response?.status === 403) {
      message.error('没有权限执行此操作')
    } else if (error.response?.status === 500) {
      message.error('服务器错误，请稍后重试')
    } else {
      const data = error.response?.data as { message?: string }
      message.error(data?.message || '请求失败')
    }
    return Promise.reject(error)
  }
)

export default api
