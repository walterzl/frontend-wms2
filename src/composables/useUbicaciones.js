import { ref, computed } from 'vue'
import api from '@/utils/api'
import { formatDate, formatDateTime } from '@/utils/helpers'

/**
 * Composable para manejo de ubicaciones
 * Alineado con el schema del backend: id, nombre, bodega_deposito, planta, activo, fecha_creacion, fecha_actualizacion
 */
export function useUbicaciones() {
  // Estado reactivo
  const ubicaciones = ref([])
  const ubicacionActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const ubicacionesActivas = computed(() => {
    return ubicaciones.value.filter(u => u.activo)
  })

  const totalUbicaciones = computed(() => ubicaciones.value.length)

  const plantasUnicas = computed(() => {
    const plantas = ubicaciones.value
      .map(u => u.planta)
      .filter(p => p)
      .filter((p, index, arr) => arr.indexOf(p) === index)
    return plantas.sort()
  })

  const bodegasUnicas = computed(() => {
    const bodegas = ubicaciones.value
      .map(u => u.bodega_deposito)
      .filter(b => b)
      .filter((b, index, arr) => arr.indexOf(b) === index)
    return bodegas.sort()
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
      
      const response = await api.get('/ubicaciones')
      
      if (response.data.success) {
        ubicaciones.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo ubicaciones')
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
      
      const response = await api.get(`/ubicaciones/${id}`)
      
      if (response.data.success) {
        ubicacionActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo ubicación')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (ubicacionData) => {
    try {
      loading.value = true
      error.value = null

      // Solo enviar campos que existen en el schema
      const dataToSend = {
        nombre: ubicacionData.nombre,
        bodega_deposito: ubicacionData.bodega_deposito,
        planta: ubicacionData.planta,
        activo: ubicacionData.activo !== undefined ? ubicacionData.activo : true
      }

      const response = await api.post('/ubicaciones', dataToSend)
      
      if (response.data.success) {
        ubicaciones.value.unshift(response.data.data)
        ubicacionActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error creando ubicación')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, ubicacionData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      // Solo enviar campos que existen en el schema
      const dataToSend = {
        nombre: ubicacionData.nombre,
        bodega_deposito: ubicacionData.bodega_deposito,
        planta: ubicacionData.planta,
        activo: ubicacionData.activo !== undefined ? ubicacionData.activo : true
      }

      const response = await api.put(`/ubicaciones/${id}`, dataToSend)
      
      if (response.data.success) {
        const index = ubicaciones.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          ubicaciones.value[index] = response.data.data
        }
        
        // Actualizar ubicación actual si es la misma
        if (ubicacionActual.value && ubicacionActual.value.id === parseInt(id)) {
          ubicacionActual.value = response.data.data
        }
        
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando ubicación')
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

      const response = await api.patch(`/ubicaciones/${id}/desactivar`)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = ubicaciones.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          ubicaciones.value[index] = { ...ubicaciones.value[index], activo: false }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error desactivando ubicación')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, ubicacionData = {}) => {
    try {
      const actionId = `activate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/ubicaciones/${id}/activar`, ubicacionData)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = ubicaciones.value.findIndex(u => u.id === parseInt(id))
        if (index !== -1) {
          ubicaciones.value[index] = { ...ubicaciones.value[index], ...response.data.data, activo: true }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando ubicación')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `activate-${id}`
      setActionLoading(actionId, false)
    }
  }

  // Métodos de búsqueda y filtrado - solo con campos que existen
  const buscar = (query) => {
    if (!query || query.trim() === '') {
      return ubicaciones.value
    }
    
    const searchTerm = query.toLowerCase().trim()
    return ubicaciones.value.filter(ubicacion =>
      ubicacion.nombre?.toLowerCase().includes(searchTerm) ||
      ubicacion.planta?.toLowerCase().includes(searchTerm) ||
      ubicacion.bodega_deposito?.toLowerCase().includes(searchTerm)
    )
  }

  const filtrarPorPlanta = (planta) => {
    if (!planta) return ubicaciones.value
    return ubicaciones.value.filter(u => u.planta === planta)
  }

  const filtrarPorBodega = (bodega) => {
    if (!bodega) return ubicaciones.value
    return ubicaciones.value.filter(u => u.bodega_deposito === bodega)
  }

  // Validación local - solo campos que existen
  const validarUbicacion = (ubicacionData) => {
    const errors = {}

    // Validar nombre
    if (!ubicacionData.nombre || ubicacionData.nombre.trim() === '') {
      errors.nombre = 'El nombre de la ubicación es requerido'
    } else if (ubicacionData.nombre.length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres'
    } else if (ubicacionData.nombre.length > 100) {
      errors.nombre = 'El nombre no puede exceder 100 caracteres'
    }

    // Validar planta
    if (!ubicacionData.planta || ubicacionData.planta.trim() === '') {
      errors.planta = 'La planta es requerida'
    } else if (ubicacionData.planta.length > 50) {
      errors.planta = 'La planta no puede exceder 50 caracteres'
    }

    // Validar bodega/depósito
    if (!ubicacionData.bodega_deposito || ubicacionData.bodega_deposito.trim() === '') {
      errors.bodega_deposito = 'La bodega/depósito es requerida'
    } else if (ubicacionData.bodega_deposito.length > 100) {
      errors.bodega_deposito = 'La bodega/depósito no puede exceder 100 caracteres'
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

  // Resetear ubicación actual
  const resetearUbicacionActual = () => {
    ubicacionActual.value = null
  }

  // Datos auxiliares actualizados con valores más realistas
  const plantasDisponibles = [
    'Chimbarongo',
    'Rengo',
    'San Fernando',
    'Curicó',
    'Romeral'
  ]
  
  const bodegasDisponibles = [
    'CHIMBARONGO',
    'AGROQUIMICOS',
    'DESPACHO',
    'RECEPCION',
    'FRIGORÍFICO',
    'BODEGA GENERAL',
    'BODEGA SECA'
  ]

  return {
    // Estado reactivo
    ubicaciones,
    ubicacionActual,
    loading,
    error,

    // Computed
    ubicacionesActivas,
    totalUbicaciones,
    plantasUnicas,
    bodegasUnicas,

    // Métodos principales
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar,
    activar,

    // Métodos de utilidad
    buscar,
    filtrarPorPlanta,
    filtrarPorBodega,
    validarUbicacion,
    tieneToken,
    limpiarError,
    resetearUbicacionActual,
    setActionLoading,
    isActionLoading,

    // Datos auxiliares
    plantasDisponibles,
    bodegasDisponibles
  }
}