import { ref, computed } from 'vue'
import api from '@/utils/api'
import { formatDate, formatDateTime } from '@/utils/helpers'

/**
 * Composable para manejo de proveedores
 */
export function useProveedores() {
  // Estado reactivo
  const proveedores = ref([])
  const proveedorActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const proveedoresActivos = computed(() => {
    return proveedores.value.filter(p => p.activo)
  })

  const totalProveedores = computed(() => proveedores.value.length)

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
      
      const response = await api.get('/proveedores')
      
      if (response.data.success) {
        proveedores.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo proveedores')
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
      
      const response = await api.get(`/proveedores/${id}`)
      
      if (response.data.success) {
        proveedorActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo proveedor')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (proveedorData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/proveedores', proveedorData)
      
      if (response.data.success) {
        proveedores.value.unshift(response.data.data)
        proveedorActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error creando proveedor')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, proveedorData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.put(`/proveedores/${id}`, proveedorData)
      
      if (response.data.success) {
        const index = proveedores.value.findIndex(p => p.id === parseInt(id))
        if (index !== -1) {
          proveedores.value[index] = response.data.data
        }
        
        // Actualizar proveedor actual si es el mismo
        if (proveedorActual.value && proveedorActual.value.id === parseInt(id)) {
          proveedorActual.value = response.data.data
        }
        
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando proveedor')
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

      const response = await api.patch(`/proveedores/${id}/desactivar`)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = proveedores.value.findIndex(p => p.id === parseInt(id))
        if (index !== -1) {
          proveedores.value[index] = { ...proveedores.value[index], activo: false }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error desactivando proveedor')
      }
    } catch (err) {
      handleError(err)
      throw err
    } finally {
      const actionId = `deactivate-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, proveedorData = {}) => {
    try {
      const actionId = `activate-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/proveedores/${id}/activar`, proveedorData)
      
      if (response.data.success) {
        // Actualizar estado local
        const index = proveedores.value.findIndex(p => p.id === parseInt(id))
        if (index !== -1) {
          proveedores.value[index] = { ...proveedores.value[index], ...response.data.data, activo: true }
        }
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando proveedor')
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
      return proveedores.value
    }
    
    const searchTerm = query.toLowerCase().trim()
    return proveedores.value.filter(proveedor =>
      proveedor.nombre?.toLowerCase().includes(searchTerm)
    )
  }

  // Métodos de validación única
  const validarNombreUnico = async (nombre, excludeId = null) => {
    try {
      const params = new URLSearchParams({ nombre: nombre })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/proveedores/validar-nombre?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando nombre único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  // Validación local
  const validarProveedor = (proveedorData) => {
    const errors = {}

    // Validar nombre
    if (!proveedorData.nombre || proveedorData.nombre.trim() === '') {
      errors.nombre = 'El nombre del proveedor es requerido'
    } else if (proveedorData.nombre.length < 2) {
      errors.nombre = 'El nombre debe tener al menos 2 caracteres'
    } else if (proveedorData.nombre.length > 255) {
      errors.nombre = 'El nombre no puede exceder 255 caracteres'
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

  // Resetear proveedor actual
  const resetearProveedorActual = () => {
    proveedorActual.value = null
  }

  return {
    // Estado reactivo
    proveedores,
    proveedorActual,
    loading,
    error,

    // Computed
    proveedoresActivos,
    totalProveedores,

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
    validarProveedor,
    tieneToken,
    limpiarError,
    resetearProveedorActual,
    setActionLoading,
    isActionLoading
  }
}