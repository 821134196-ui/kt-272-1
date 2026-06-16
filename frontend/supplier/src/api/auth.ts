import axiosInstance from './index'
import { LoginRequest, LoginResponse, Supplier, User } from '@/types'

export const login = (data: LoginRequest): Promise<LoginResponse> => {
  return axiosInstance.post('/supplier/auth/login', data)
}

export const logout = (): Promise<void> => {
  return axiosInstance.post('/supplier/auth/logout')
}

export const getCurrentUser = (): Promise<User> => {
  return axiosInstance.get('/supplier/auth/user')
}

export const getSupplierInfo = (): Promise<Supplier> => {
  return axiosInstance.get('/supplier/auth/supplier')
}

export const updateSupplierInfo = (data: Partial<Supplier>): Promise<Supplier> => {
  return axiosInstance.put('/supplier/auth/supplier', data)
}

export const changePassword = (data: { oldPassword: string; newPassword: string }): Promise<void> => {
  return axiosInstance.post('/supplier/auth/password', data)
}
