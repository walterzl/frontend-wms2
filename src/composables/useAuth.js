import { ref, computed } from 'vue'
import api from '@/utils/api'

/**
 * Composable para manejo de autenticación
 */
export function useAuth() {
  // Estado reactivo
  const usuario = ref(null)
  const token = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // Computed
  const isAuthenticated = computed(() => {
    return !!(token.value || localStorage.getItem('auth_token'))
  })

  const isAdmin = computed(() => {
    return usuario.value?.rol === 'admin'
  })

  const isSupervisor = computed(() => {
    return usuario.value?.rol === 'supervisor' || isAdmin.value
  })

  const isOperador = computed(() => {
    return usuario.value?.rol === 'operador' || isSupervisor.value
  })

  // Métodos
  const login = async (credentials) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/auth/login', credentials)

      if (response.data.success) {
        const { token: authToken, usuario: user } = response.data.data

        // Guardar en estado
        token.value = authToken
        usuario.value = user

        // Guardar en localStorage
        localStorage.setItem('auth_token', authToken)
        localStorage.setItem('user_data', JSON.stringify(user))

        return { token: authToken, user }
      } else {
        throw new Error(response.data.message || 'Error en autenticación')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Error en autenticación'
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = () => {
    // Limpiar estado
    token.value = null
    usuario.value = null
    error.value = null

    // Limpiar localStorage
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')

    // Opcional: Notificar al backend
    try {
      api.post('/auth/logout').catch(() => {
        // Ignorar errores de logout del backend
      })
    } catch (e) {
      // Ignorar errores
    }
  }

  const verificarToken = async () => {
    try {
      const storedToken = localStorage.getItem('auth_token')
      const storedUser = localStorage.getItem('user_data')

      if (!storedToken || !storedUser) {
        return false
      }

      // Verificar que el token sigue siendo válido
      const response = await api.get('/auth/verify-token')

      if (response.data.success) {
        token.value = storedToken
        usuario.value = JSON.parse(storedUser)
        return true
      } else {
        // Token inválido, limpiar
        logout()
        return false
      }
    } catch (err) {
      // Token inválido o error de red, limpiar
      logout()
      return false
    }
  }

  const cambiarPassword = async (passwordData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/auth/change-password', passwordData)

      if (response.data.success) {
        return response.data
      } else {
        throw new Error(response.data.message || 'Error cambiando contraseña')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Error cambiando contraseña'
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizarPerfil = async (perfilData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.put('/auth/profile', perfilData)

      if (response.data.success) {
        // Actualizar usuario en estado y localStorage
        usuario.value = { ...usuario.value, ...response.data.data }
        localStorage.setItem('user_data', JSON.stringify(usuario.value))
        
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando perfil')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Error actualizando perfil'
      throw err
    } finally {
      loading.value = false
    }
  }

  const solicitarResetPassword = async (email) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/auth/forgot-password', { email })

      if (response.data.success) {
        return response.data
      } else {
        throw new Error(response.data.message || 'Error solicitando reset de contraseña')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Error solicitando reset de contraseña'
      throw err
    } finally {
      loading.value = false
    }
  }

  const resetPassword = async (resetData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/auth/reset-password', resetData)

      if (response.data.success) {
        return response.data
      } else {
        throw new Error(response.data.message || 'Error reseteando contraseña')
      }
    } catch (err) {
      error.value = err.response?.data?.message || err.message || 'Error reseteando contraseña'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Inicializar desde localStorage al crear el composable
  const init = () => {
    const storedToken = localStorage.getItem('auth_token')
    const storedUser = localStorage.getItem('user_data')

    if (storedToken && storedUser) {
      try {
        token.value = storedToken
        usuario.value = JSON.parse(storedUser)
      } catch (e) {
        // Error parseando datos, limpiar
        logout()
      }
    }
  }

  // Limpiar error
  const limpiarError = () => {
    error.value = null
  }

  // Validar permisos
  const puedeAcceder = (requiredRole) => {
    if (!usuario.value) return false

    const roles = ['operador', 'supervisor', 'admin']
    const userRoleIndex = roles.indexOf(usuario.value.rol)
    const requiredRoleIndex = roles.indexOf(requiredRole)

    return userRoleIndex >= requiredRoleIndex
  }

  // Inicializar al importar
  init()

  return {
    // Estado
    usuario,
    token,
    loading,
    error,

    // Computed
    isAuthenticated,
    isAdmin,
    isSupervisor,
    isOperador,

    // Métodos principales
    login,
    logout,
    verificarToken,
    cambiarPassword,
    actualizarPerfil,
    solicitarResetPassword,
    resetPassword,

    // Utilidades
    limpiarError,
    puedeAcceder,
    init
  }
}