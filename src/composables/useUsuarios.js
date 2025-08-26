import { ref, computed } from 'vue'
import api from '@/utils/api'
import { formatDate, formatDateTime } from '@/utils/helpers'

/**
 * Composable para manejo de usuarios
 */
export function useUsuarios() {
  // Estado reactivo
  const usuarios = ref([])
  const usuarioActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const usuariosActivos = computed(() => {
    return usuarios.value.filter(u => u.activo)
  })

  const totalUsuarios = computed(() => usuarios.value.length)

  const rolesDisponibles = computed(() => {
    const roles = usuarios.value
      .map(u => u.rol)
      .filter(r => r)
      .filter((r, index, arr) => arr.indexOf(r) === index)
    return roles.sort()
  })

  const plantasAsignadas = computed(() => {
    const plantas = usuarios.value
      .map(u => u.planta_asignada)
      .filter(p => p)
      .filter((p, index, arr) => arr.indexOf(p) === index)
    return plantas.sort()
  })

  // Métodos para manejar loading states
  const setActionLoading = (actionId, isLoading) => {
    if (isLoading) {
      loadingActions.value.add(actionId)
    } else {
      loadingActions.value.delete(actionId)
    }
  }

  const isActionLoading = (actionId) => {
    return loadingActions.value.has(actionId)
  }

  // Manejo de errores
  const handleError = (err) => {
    console.error('API Error:', err)
    const message = err.response?.data?.message || err.message || 'Error desconocido'
    error.value = message
    return message
  }

  // Métodos principales
  const obtenerTodos = async () => {
    try {
      loading.value = true
      error.value = null
      
      const response = await api.get('/usuarios')
      
      if (response.data.success) {
        usuarios.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo usuarios')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const obtenerPorId = async (id) => {
    try {
      const actionId = `get-${id}`
      setActionLoading(actionId, true)
      error.value = null
      
      const response = await api.get(`/usuarios/${id}`)
      
      if (response.data.success) {
        usuarioActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo usuario')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (usuarioData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/usuarios', usuarioData)
      
      if (response.data.success) {
        // Agregar el nuevo usuario a la lista local (sin password_hash)
        const usuarioSeguro = { ...response.data.data }
        delete usuarioSeguro.password_hash
        usuarios.value.unshift(usuarioSeguro)
        usuarioActual.value = usuarioSeguro
        return usuarioSeguro
      } else {
        throw new Error(response.data.message || 'Error creando usuario')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, usuarioData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.put(`/usuarios/${id}`, usuarioData)
      
      if (response.data.success) {
        // Actualizar usuario en la lista local (sin password_hash)
        const usuarioSeguro = { ...response.data.data }
        delete usuarioSeguro.password_hash
        
        const index = usuarios.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          usuarios.value[index] = usuarioSeguro
        }
        
        // Actualizar usuario actual si es el mismo
        if (usuarioActual.value && usuarioActual.value.id === parseInt(id)) {
          usuarioActual.value = usuarioSeguro
        }
        
        return usuarioSeguro
      } else {
        throw new Error(response.data.message || 'Error actualizando usuario')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `update-${id}`
      setActionLoading(actionId, false)
    }
  }

  const desactivar = async (id) => {
    try {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/usuarios/${id}/desactivar`)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = usuarios.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          usuarios.value[index] = { ...usuarios.value[index], activo: false }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error desactivando usuario')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, usuarioData = {}) => {
    try {
      const actionId = `activate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/usuarios/${id}/activar`, usuarioData)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = usuarios.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          usuarios.value[index] = { ...usuarios.value[index], ...response.data.data, activo: true }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando usuario')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `activate-${id}`
      setActionLoading(actionId, false)
    }
  }

  // Métodos de búsqueda y filtrado
  const buscar = (query) => {
    if (!query || query.trim() === '') {
      return usuarios.value
    }
    
    const searchTerm = query.toLowerCase().trim()
    return usuarios.value.filter(usuario =>
      usuario.nombre_usuario?.toLowerCase().includes(searchTerm) ||
      usuario.nombre_completo?.toLowerCase().includes(searchTerm) ||
      usuario.email?.toLowerCase().includes(searchTerm) ||
      usuario.rol?.toLowerCase().includes(searchTerm) ||
      usuario.planta_asignada?.toLowerCase().includes(searchTerm)
    )
  }

  const filtrarPorRol = (rol) => {
    if (!rol) return usuarios.value
    return usuarios.value.filter(u => u.rol === rol)
  }

  const filtrarPorPlanta = (planta) => {
    if (!planta) return usuarios.value
    return usuarios.value.filter(u => u.planta_asignada === planta)
  }

  // Métodos de validación única
  const validarUsuarioUnico = async (nombreUsuario, excludeId = null) => {
    try {
      const params = new URLSearchParams({ nombre_usuario: nombreUsuario })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/usuarios/validar-usuario?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando usuario único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  const validarEmailUnico = async (email, excludeId = null) => {
    try {
      const params = new URLSearchParams({ email: email })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/usuarios/validar-email?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando email único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  // Validación local
  const validarUsuario = (usuarioData, isEditing = false) => {
    const errors = {}

    // Validar nombre de usuario
    if (!usuarioData.nombre_usuario || usuarioData.nombre_usuario.trim() === '') {
      errors.nombre_usuario = 'El nombre de usuario es requerido'
    } else if (usuarioData.nombre_usuario.length < 3) {
      errors.nombre_usuario = 'El nombre de usuario debe tener al menos 3 caracteres'
    } else if (!/^[a-zA-Z0-9._-]+$/.test(usuarioData.nombre_usuario)) {
      errors.nombre_usuario = 'El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos'
    }

    // Validar nombre completo
    if (!usuarioData.nombre_completo || usuarioData.nombre_completo.trim() === '') {
      errors.nombre_completo = 'El nombre completo es requerido'
    } else if (usuarioData.nombre_completo.length < 2) {
      errors.nombre_completo = 'El nombre completo debe tener al menos 2 caracteres'
    }

    // Validar email
    if (!usuarioData.email || usuarioData.email.trim() === '') {
      errors.email = 'El email es requerido'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(usuarioData.email)) {
      errors.email = 'El formato del email no es válido'
    }

    // Validar contraseña (solo requerida al crear)
    if (!isEditing) {
      if (!usuarioData.password || usuarioData.password.trim() === '') {
        errors.password = 'La contraseña es requerida'
      } else if (usuarioData.password.length < 8) {
        errors.password = 'La contraseña debe tener al menos 8 caracteres'
      }
    }

    // Validar planta asignada (opcional)
    if (usuarioData.planta_asignada && usuarioData.planta_asignada.length > 50) {
      errors.planta_asignada = 'La planta asignada no puede exceder 50 caracteres'
    }

    // Validar rol
    if (!usuarioData.rol || usuarioData.rol.trim() === '') {
      errors.rol = 'El rol es requerido'
    } else if (!rolesPermitidos.includes(usuarioData.rol)) {
      errors.rol = `El rol debe ser uno de: ${rolesPermitidos.join(', ')}`
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  // Verificar si hay token válido
  const tieneToken = () => {
    return !!localStorage.getItem('auth_token')
  }

  // Limpiar error
  const limpiarError = () => {
    error.value = null
  }

  // Resetear usuario actual
  const resetearUsuarioActual = () => {
    usuarioActual.value = null
  }

  // Datos auxiliares
  const rolesPermitidos = ['operador', 'supervisor', 'admin']
  const sugerenciasRoles = rolesPermitidos
  const sugerenciasPlantas = [
    'Rancagua',
    'Chimbarongo'
  ]

  return {
    // Estado reactivo
    usuarios,
    usuarioActual,
    loading,
    error,

    // Computed
    usuariosActivos,
    totalUsuarios,
    rolesDisponibles,
    plantasAsignadas,

    // Métodos principales
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar,
    activar,

    // Métodos de validación única
    validarUsuarioUnico,
    validarEmailUnico,

    // Métodos de utilidad
    buscar,
    filtrarPorRol,
    filtrarPorPlanta,
    validarUsuario,
    tieneToken,
    limpiarError,
    resetearUsuarioActual,
    setActionLoading,
    isActionLoading,

    // Datos auxiliares
    rolesPermitidos,
    sugerenciasRoles,
    sugerenciasPlantas
  }
}