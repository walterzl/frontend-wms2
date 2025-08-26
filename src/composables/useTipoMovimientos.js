import { ref, computed } from 'vue'
import api from '@/utils/api'
import { formatDate, formatDateTime } from '@/utils/helpers'

/**
 * Composable para manejo de tipos de movimientos
 */
export function useTipoMovimientos() {
  // Estado reactivo
  const tipoMovimientos = ref([])
  const tipoMovimientoActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const tipoMovimientosActivos = computed(() => {
    return tipoMovimientos.value.filter(tm => tm.activo)
  })

  const totalTipoMovimientos = computed(() => tipoMovimientos.value.length)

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
      
      const response = await api.get('/tipo-movimientos-app')
      
      if (response.data.success) {
        tipoMovimientos.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo tipos de movimientos')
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
      
      const response = await api.get(`/tipo-movimientos-app/${id}`)
      
      if (response.data.success) {
        tipoMovimientoActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo tipo de movimiento')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (tipoMovimientoData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/tipo-movimientos-app', tipoMovimientoData)
      
      if (response.data.success) {
        tipoMovimientos.value.unshift(response.data.data)
        tipoMovimientoActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error creando tipo de movimiento')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, tipoMovimientoData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.put(`/tipo-movimientos-app/${id}`, tipoMovimientoData)
      
      if (response.data.success) {
        const index = tipoMovimientos.value.findIndex(tm => tm.id === parseInt(id))
        if (index !== -1) {
          tipoMovimientos.value[index] = response.data.data
        }
        
        // Actualizar tipo de movimiento actual si es el mismo
        if (tipoMovimientoActual.value && tipoMovimientoActual.value.id === parseInt(id)) {
          tipoMovimientoActual.value = response.data.data
        }
        
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando tipo de movimiento')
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

      const response = await api.patch(`/tipo-movimientos-app/${id}/desactivar`)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = tipoMovimientos.value.findIndex(tm => tm.id === parseInt(id))
        if (index !== -1) {
          tipoMovimientos.value[index] = { ...tipoMovimientos.value[index], activo: false }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error desactivando tipo de movimiento')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, tipoMovimientoData = {}) => {
    try {
      const actionId = `activate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/tipo-movimientos-app/${id}/activar`, tipoMovimientoData)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = tipoMovimientos.value.findIndex(tm => tm.id === parseInt(id))
        if (index !== -1) {
          tipoMovimientos.value[index] = { ...tipoMovimientos.value[index], ...response.data.data, activo: true }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando tipo de movimiento')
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
      return tipoMovimientos.value
    }
    
    const searchTerm = query.toLowerCase().trim()
    return tipoMovimientos.value.filter(tipoMovimiento =>
      tipoMovimiento.nombre?.toLowerCase().includes(searchTerm) ||
      tipoMovimiento.descripcion?.toLowerCase().includes(searchTerm)
    )
  }

  // Métodos de validación única
  const validarNombreUnico = async (nombre, excludeId = null) => {
    try {
      const params = new URLSearchParams({ nombre: nombre })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/tipo-movimientos-app/validar-nombre?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando nombre único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  // Validación local
  const validarTipoMovimiento = (tipoMovimientoData) => {
    const errors = {}

    // Validar nombre
    if (!tipoMovimientoData.nombre || tipoMovimientoData.nombre.trim() === '') {
      errors.nombre = 'El nombre del tipo de movimiento es requerido'
    } else if (tipoMovimientoData.nombre.length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres'
    } else if (tipoMovimientoData.nombre.length > 100) {
      errors.nombre = 'El nombre no puede exceder 100 caracteres'
    }

    // Validar descripción (opcional)
    if (tipoMovimientoData.descripcion && tipoMovimientoData.descripcion.length > 500) {
      errors.descripcion = 'La descripción no puede exceder 500 caracteres'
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

  // Resetear tipo de movimiento actual
  const resetearTipoMovimientoActual = () => {
    tipoMovimientoActual.value = null
  }

  return {
    // Estado reactivo
    tipoMovimientos,
    tipoMovimientoActual,
    loading,
    error,

    // Computed
    tipoMovimientosActivos,
    totalTipoMovimientos,

    // Métodos principales
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar,
    activar,

    // Métodos de validación única
    validarNombreUnico,

    // Métodos de utilidad
    buscar,
    validarTipoMovimiento,
    tieneToken,
    limpiarError,
    resetearTipoMovimientoActual,
    setActionLoading,
    isActionLoading
  }
}