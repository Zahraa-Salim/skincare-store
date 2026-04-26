import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = localStorage.getItem('lum_token')

    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }

    return config
  },
  (error: AxiosError): Promise<never> => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError): Promise<never> => {
    if (error.response?.status === 401) {
      localStorage.removeItem('lum_token')
      localStorage.removeItem('lum_user')
      // Don't redirect if already on auth pages
      const isAuthPage = ['/login', '/register'].some(p =>
        window.location.pathname.startsWith(p)
      );
      if (!isAuthPage) {
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
      }
    }

    return Promise.reject(error)
  },
)

export default api
