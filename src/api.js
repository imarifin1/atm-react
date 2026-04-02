import axios from "axios";

const API = axios.create({
  baseURL: 'http://localhost:5000'
});

API.interceptors.request.use((config) => {
  const auth = JSON.parse(localStorage.getItem('auth'));

  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }

  return config;
});

// Interceptor untuk handle network errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth');
      window.location.href = '/';
    }

    if (!navigator.onLine) {
      return Promise.reject({
        ...error,
        isOffline: true,
        message: 'Tidak ada koneksi internet. Data akan dimuat dari cache.'
      });
    }
    
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      return Promise.reject({
        ...error,
        isNetworkError: true,
        message: 'Terjadi kesalahan jaringan. Silakan coba lagi.'
      });
    }
    
    return Promise.reject(error);
  }
);

export default API;

