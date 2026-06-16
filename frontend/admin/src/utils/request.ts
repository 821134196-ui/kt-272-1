import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { message } from 'antd';
import { ApiResponse } from '@/types/api';
import { useAuthStore } from '@/store/useAuthStore';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';

const axiosInstance: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const res = response.data;
    if (res.success) {
      return response;
    }
    message.error(res.message || '请求失败');
    return Promise.reject(new Error(res.message || '请求失败'));
  },
  (error) => {
    const status = error.response?.status;
    const messageText = error.response?.data?.message || error.message;

    switch (status) {
      case 401:
        message.error('登录已过期，请重新登录');
        useAuthStore.getState().logout();
        window.location.href = '/login';
        break;
      case 403:
        message.error('没有权限访问该资源');
        break;
      case 404:
        message.error('请求的资源不存在');
        break;
      case 500:
        message.error('服务器错误，请稍后重试');
        break;
      default:
        message.error(messageText || '网络错误');
    }

    return Promise.reject(error);
  }
);

export interface RequestConfig extends AxiosRequestConfig {
  showError?: boolean;
}

async function request<T = any>(config: RequestConfig): Promise<T> {
  const response: AxiosResponse<ApiResponse<T>> = await axiosInstance(config);
  return response.data.data;
}

export function get<T = any>(url: string, params?: any, config?: RequestConfig): Promise<T> {
  return request<T>({
    method: 'GET',
    url,
    params,
    ...config
  });
}

export function post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
  return request<T>({
    method: 'POST',
    url,
    data,
    ...config
  });
}

export function put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T> {
  return request<T>({
    method: 'PUT',
    url,
    data,
    ...config
  });
}

export function del<T = any>(url: string, params?: any, config?: RequestConfig): Promise<T> {
  return request<T>({
    method: 'DELETE',
    url,
    params,
    ...config
  });
}

export function upload<T = any>(url: string, file: File, config?: RequestConfig): Promise<T> {
  const formData = new FormData();
  formData.append('file', file);
  return request<T>({
    method: 'POST',
    url,
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config
  });
}

export function download(url: string, params?: any, filename?: string): Promise<void> {
  return axiosInstance({
    method: 'GET',
    url,
    params,
    responseType: 'blob'
  }).then((response) => {
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename || url.split('/').pop() || 'download';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  });
}

export default axiosInstance;
