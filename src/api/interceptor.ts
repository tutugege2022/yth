import appConfig from '@/config';
import axios, { type InternalAxiosRequestConfig } from 'axios';

const request = axios.create({
  baseURL: appConfig.env.API_BASE_URL,
});

request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  // 从 URL 获取 token
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

request.interceptors.response.use(
  (response) => {
    // 检查响应类型，如果是blob类型，直接返回响应对象
    if (response.config.responseType === 'blob') {
      return response;
    }

    //响应拦截
    const { data } = response;

    // 统一响应格式处理
    if (data.code === 200 || data.code === 0) {
      return data;
    } else {
      // message.error(data.message || '请求失败');
      console.error(data.message || '请求失败');
      return Promise.reject(new Error(data.message));
    }
  },
  (error) => {
    // 统一错误处理
    if (error.response?.status === 401) {
      // message.error('Token 已过期，请重新获取');
      console.error('Token 已过期，请重新获取');
      // 可以重定向到登录页面或刷新 token
    } else if (error.response?.status === 403) {
      // message.error('权限不足');
      console.error('权限不足');
    } else {
      // message.error(error.message || '网络错误');
      console.error(error.message || '网络错误');
    }

    return Promise.reject(error);
  },
);

export default request;
