import { ref, computed } from 'vue'
import api from '@/utils/api'

/**
 * Composable para manejo de materiales
 */
export function useMateriales() {


  // Estado reactivo
  const materiales = ref([])
  const materialActual = ref(null)
  const loading = ref(false)
  const loadingActions = ref(new Set()) // Para manejar múltiples loading states
  const error = ref(null)

  // Computed
  const clasificacionesUnicas = computed(() => {
    const clasificaciones = materiales.value
      .map(m => m.clasificacion)
      .filter(c => c)
      .filter((c, index, arr) => arr.indexOf(c) === index)
    return clasificaciones.sort()
  })

  const unidadesUnicas = computed(() => {
    const unidades = materiales.value
      .map(m => m.unidad_medida)
      .filter(u => u)
      .filter((u, index, arr) => arr.indexOf(u) === index)
    return unidades.sort()
  })

  const materialesActivos = computed(() => {
    return materiales.value.filter(m => m.activo)
  })

  const totalMateriales = computed(() => materiales.value.length)
  const materialesFrio = computed(() => materiales.value.filter(m => m.frio === 'Si').length)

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

  // Métodos principales
  const obtenerTodos = async () => {
    try {
      loading.value = true
      error.value = null

      const response = await api.get('/materiales')

      if (response.data.success) {
        materiales.value = response.data.data || []
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo materiales')
      }
    } catch (err) {
      console.error('Error obteniendo materiales:', err)
      error.value = err.response?.data?.message || err.message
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

      const response = await api.get(`/materiales/${id}`)

      if (response.data.success) {
        materialActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error obteniendo material')
      }
    } catch (err) {
      console.error('Error obteniendo material:', err)
      if (err.response?.status === 404) {
        error.value = 'Material no encontrado'
      } else {
        error.value = err.response?.data?.message || err.message
      }
      throw err
    } finally {
      const actionId = `get-${id}`
      setActionLoading(actionId, false)
    }
  }

  const crear = async (materialData) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.post('/materiales', materialData)

      if (response.data.success) {
        // Agregar el nuevo material a la lista local
        materiales.value.unshift(response.data.data)
        materialActual.value = response.data.data
        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error creando material')
      }
    } catch (err) {
      console.error('Error creando material:', err)
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  const actualizar = async (id, materialData) => {
    try {
      const actionId = `update-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.put(`/materiales/${id}`, materialData)

      if (response.data.success) {
        // Actualizar material en la lista local
        const index = materiales.value.findIndex(m => m.id === parseInt(id))
        if (index !== -1) {
          materiales.value[index] = response.data.data
        }

        // Actualizar material actual si es el mismo
        if (materialActual.value && materialActual.value.id === parseInt(id)) {
          materialActual.value = response.data.data
        }

        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error actualizando material')
      }
    } catch (err) {
      console.error('Error actualizando material:', err)
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      const actionId = `update-${id}`
      setActionLoading(actionId, false)
    }
  }

  const desactivar = async (id) => {
    try {
      const actionId = `disable-${id}`
      setActionLoading(actionId, true)
      error.value = null

      const response = await api.patch(`/materiales/${id}/disable`)

      if (response.data.success) {
        // Actualizar estado en la lista local
        const index = materiales.value.findIndex(m => m.id === parseInt(id))
        if (index !== -1) {
          materiales.value[index].activo = false
        }

        // Actualizar material actual si es el mismo
        if (materialActual.value && materialActual.value.id === parseInt(id)) {
          materialActual.value.activo = false
        }

        return true
      } else {
        throw new Error(response.data.message || 'Error desactivando material')
      }
    } catch (err) {
      console.error('Error desactivando material:', err)
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      const actionId = `disable-${id}`
      setActionLoading(actionId, false)
    }
  }

  const activar = async (id, materialData) => {
    try {
      const actionId = `enable-${id}`
      setActionLoading(actionId, true)
      error.value = null

      // Activar usando PUT con activo: true
      const dataToSend = {
        ...materialData,
        activo: true
      }

      const response = await api.put(`/materiales/${id}`, dataToSend)

      if (response.data.success) {
        // Actualizar estado en la lista local
        const index = materiales.value.findIndex(m => m.id === parseInt(id))
        if (index !== -1) {
          materiales.value[index] = response.data.data
        }

        // Actualizar material actual si es el mismo
        if (materialActual.value && materialActual.value.id === parseInt(id)) {
          materialActual.value = response.data.data
        }

        return response.data.data
      } else {
        throw new Error(response.data.message || 'Error activando material')
      }
    } catch (err) {
      console.error('Error activando material:', err)
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      const actionId = `enable-${id}`
      setActionLoading(actionId, false)
    }
  }

  // Métodos de utilidad
  const buscar = (query) => {
    if (!query) return materialesActivos.value
    
    const queryLower = query.toLowerCase()
    return materialesActivos.value.filter(material =>
      material.codigo_ranco.toLowerCase().includes(queryLower) ||
      material.nombre_material.toLowerCase().includes(queryLower) ||
      (material.cod_nombre && material.cod_nombre.toLowerCase().includes(queryLower)) ||
      (material.clasificacion && material.clasificacion.toLowerCase().includes(queryLower))
    )
  }

  const filtrarPorClasificacion = (clasificacion) => {
    if (!clasificacion) return materialesActivos.value
    return materialesActivos.value.filter(m => m.clasificacion === clasificacion)
  }

  const filtrarPorFrio = (frio) => {
    if (!frio) return materialesActivos.value
    return materialesActivos.value.filter(m => m.frio === frio)
  }

  // Método de validación única
  const validarCodigoClasificacionUnico = async (codigoRanco, clasificacion, excludeId = null) => {
    try {
      const params = new URLSearchParams({
        codigo_ranco: codigoRanco,
        clasificacion: clasificacion || ''
      })
      if (excludeId) {
        params.append('exclude_id', excludeId)
      }

      const response = await api.get(`/materiales/validar-codigo-clasificacion?${params}`)
      return response.data.disponible || false
    } catch (error) {
      console.warn('Error validando código + clasificación único:', error)
      return true // En caso de error, asumir disponible
    }
  }

  const validarMaterial = (materialData) => {
    const errores = {}

    // Validar código ranco
    if (!materialData.codigo_ranco || !materialData.codigo_ranco.trim()) {
      errores.codigo_ranco = 'El código ranco es requerido'
    } else if (materialData.codigo_ranco.length > 50) {
      errores.codigo_ranco = 'El código no puede exceder 50 caracteres'
    }

    // Validar nombre material
    if (!materialData.nombre_material || !materialData.nombre_material.trim()) {
      errores.nombre_material = 'El nombre del material es requerido'
    } else if (materialData.nombre_material.length > 300) {
      errores.nombre_material = 'El nombre no puede exceder 300 caracteres'
    }

    // Validar clasificación
    if (materialData.clasificacion && materialData.clasificacion.length > 50) {
      errores.clasificacion = 'La clasificación no puede exceder 50 caracteres'
    }

    // Validar unidad de medida
    if (materialData.unidad_medida && materialData.unidad_medida.length > 50) {
      errores.unidad_medida = 'La unidad de medida no puede exceder 50 caracteres'
    }

    // Validar frío
    if (materialData.frio && !['Si', 'No'].includes(materialData.frio)) {
      errores.frio = 'El campo frío debe ser "Si" o "No"'
    }

    // Validar código nombre
    if (materialData.cod_nombre && materialData.cod_nombre.length > 400) {
      errores.cod_nombre = 'El código nombre no puede exceder 400 caracteres'
    }

    return {
      esValido: Object.keys(errores).length === 0,
      errores
    }
  }

  const limpiarError = () => {
    error.value = null
  }

  const resetearMaterialActual = () => {
    materialActual.value = null
  }

  // Datos para formularios
  const sugerenciasClasificacion = [
    'Kit',
    'Normal',
    'Armado',
    'Guagua',
    'Por armar'
  ]

  const sugerenciasUnidadMedida = [
    'Unidad',
    'Litros',
    'Rollo',
    'kg',
    'gramos',
    'metros',
    'cajas',
    'paquetes',
    'bolsas'
  ]

  return {
    // Estado
    materiales,
    materialActual,
    loading,
    loadingActions,
    error,

    // Computed
    clasificacionesUnicas,
    unidadesUnicas,
    materialesActivos,
    totalMateriales,
    materialesFrio,

    // Métodos principales
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    desactivar,
    activar,

    // Métodos de utilidad
    buscar,
    filtrarPorClasificacion,
    filtrarPorFrio,
    validarCodigoClasificacionUnico,
    validarMaterial,
    limpiarError,
    resetearMaterialActual,
    setActionLoading,
    isActionLoading,
    filtrarPorFrio,
    validarMaterial,
    limpiarError,
    resetearMaterialActual,
    setActionLoading,
    isActionLoading,

    // Datos auxiliares
    sugerenciasClasificacion,
    sugerenciasUnidadMedida
  }
}