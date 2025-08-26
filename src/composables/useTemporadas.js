import { ref, computed } from 'vue'
import api from '@/utils/api'
import { formatDate, formatDateTime } from '@/utils/helpers'

/**
 * Composable para manejo de temporadas
 */
export function useTemporadas() {
  // Estado reactivo
  const temporadas = ref([])
  const temporadaActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const temporadasActivas = computed(() => {
    return temporadas.value.filter(t => t.activo)
  })

  const totalTemporadas = computed(() => temporadas.value.length)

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
      
      const response = await api.get('/temporadas-app')
      
      if (response.data.success) {
        temporadas.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo temporadas')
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
      
      const response = await api.get(`/temporadas-app/${id}`)
      
      if (response.data.success) {
        temporadaActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo temporada')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (temporadaData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/temporadas-app', temporadaData)
      
      if (response.data.success) {
        temporadas.value.unshift(response.data.data)
        temporadaActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error creando temporada')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, temporadaData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.put(`/temporadas-app/${id}`, temporadaData)
      
      if (response.data.success) {
        const index = temporadas.value.findIndex(t => t.id === parseInt(id))
        if (index !== -1) {
          temporadas.value[index] = response.data.data
        }
        
        // Actualizar temporada actual si es la misma
        if (temporadaActual.value && temporadaActual.value.id === parseInt(id)) {
          temporadaActual.value = response.data.data
        }
        
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando temporada')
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

      const response = await api.patch(`/temporadas-app/${id}/desactivar`)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = temporadas.value.findIndex(t => t.id === parseInt(id))
        if (index !== -1) {
          temporadas.value[index] = { ...temporadas.value[index], activo: false }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error desactivando temporada')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, temporadaData = {}) => {
    try {
      const actionId = `activate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/temporadas-app/${id}/activar`, temporadaData)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = temporadas.value.findIndex(t => t.id === parseInt(id))
        if (index !== -1) {
          temporadas.value[index] = { ...temporadas.value[index], ...response.data.data, activo: true }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando temporada')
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
      return temporadas.value
    }
    
    const searchTerm = query.toLowerCase().trim()
    return temporadas.value.filter(temporada =>
      temporada.nombre?.toLowerCase().includes(searchTerm)
    )
  }

  // Utilidad para formatear fecha para input
  const formatDateForInput = (date) => {
    if (!date) return ''
    const d = new Date(date)
    return d.toISOString().split('T')[0]
  }

  // Métodos de validación única
  const validarNombreUnico = async (nombre, excludeId = null) => {
    try {
      const params = new URLSearchParams({ nombre: nombre })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/temporadas-app/validar-nombre?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando nombre único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  // Validación local
  const validarTemporada = (temporadaData) => {
    const errors = {}

    // Validar nombre
    if (!temporadaData.nombre || temporadaData.nombre.trim() === '') {
      errors.nombre = 'El nombre de la temporada es requerido'
    } else if (temporadaData.nombre.length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres'
    } else if (temporadaData.nombre.length > 100) {
      errors.nombre = 'El nombre no puede exceder 100 caracteres'
    }

    // Validar fechas
    if (temporadaData.fecha_inicio && temporadaData.fecha_fin) {
      const inicio = new Date(temporadaData.fecha_inicio)
      const fin = new Date(temporadaData.fecha_fin)
      
      if (inicio >= fin) {
        errors.fecha_fin = 'La fecha de fin debe ser posterior a la fecha de inicio'
      }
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

  // Resetear temporada actual
  const resetearTemporadaActual = () => {
    temporadaActual.value = null
  }

  return {
    // Estado
    temporadas,
    temporadaActual,
    loading,
    loadingActions,
    error,

    // Computed
    temporadasActivas,
    totalTemporadas,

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
    formatDateForInput,
    validarTemporada,
    tieneToken,
    limpiarError,
    resetearTemporadaActual,
    setActionLoading,
    isActionLoading
  }
}