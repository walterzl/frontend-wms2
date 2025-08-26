import { defineStore } from 'pinia';
import api from '../utils/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    loading: false,
    error: null
  }),

  actions: {
    async login(credentials) {
      this.loading = true;
      this.error = null;

      try {
        const response = await api.post('/auth/login', credentials);

        if (response.data.success) {
          this.user = response.data.data;
          this.isAuthenticated = true;
          localStorage.setItem('user', JSON.stringify(this.user));
          return true;
        }

        return false;
      } catch (error) {
        this.error = error.response?.data?.error || 'Error de conexión';
        return false;
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.user = null;
      this.isAuthenticated = false;
      localStorage.removeItem('user');
    },

    initializeAuth() {
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        this.user = JSON.parse(savedUser);
        this.isAuthenticated = true;
      }
    }
  }
});