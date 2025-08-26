import { ref, computed } from 'vue'
import api from '@/utils/api'

/**
 * Composable para manejar operaciones CRUD básicas
 * @param {string} apiEndpoint - Endpoint base de la API (ej: '/api/materiales')
 * @param {Object} options - Opciones adicionales
 */
export function useCrud(apiEndpoint, options = {}) {
  const {
    defaultSortBy = 'id',
    defaultSortOrder = 'asc',
    pageSize = 20,
    transformItem = (item) => item,
    validateItem = () => true
  } = options

  // Estado reactivo
  const items = ref([])
  const currentItem = ref(null)
  const loading = ref(false)
  const creating = ref(false)
  const updating = ref(false)
  const deleting = ref(false)
  const error = ref(null)
  
  // Paginación
  const currentPage = ref(1)
  const totalItems = ref(0)
  const totalPages = ref(0)
  
  // Filtros y búsqueda
  const searchQuery = ref('')
  const filters = ref({})
  const sortBy = ref(defaultSortBy)
  const sortOrder = ref(defaultSortOrder)

  // Computed
  const isLoading = computed(() => loading.value || creating.value || updating.value || deleting.value)
  
  const pagination = computed(() => ({
    currentPage: currentPage.value,
    totalPages: totalPages.value,
    totalItems: totalItems.value,
    pageSize,
    from: ((currentPage.value - 1) * pageSize) + 1,
    to: Math.min(currentPage.value * pageSize, totalItems.value)
  }))

  // Construir URL con parámetros
  const buildUrl = (endpoint = '', params = {}) => {
    const url = new URL(`${apiEndpoint}${endpoint}`, window.location.origin)
    
    Object.keys(params).forEach(key => {
      if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
        url.searchParams.append(key, params[key])
      }
    })
    
    return url.toString().replace(window.location.origin, '')
  }

  // Manejo de errores
  const handleError = (err) => {
    console.error('API Error:', err)
    error.value = err.response?.data?.message || err.message || 'Error desconocido'
  }

  // Obtener todos los items
  const fetchItems = async (params = {}) => {
    try {
      loading.value = true
      error.value = null

      const queryParams = {
        page: currentPage.value,
        limit: pageSize,
        search: searchQuery.value,
        sortBy: sortBy.value,
        sortOrder: sortOrder.value,
        ...filters.value,
        ...params
      }

      const response = await api.get(apiEndpoint, { params: queryParams })

      if (response.data.success) {
        items.value = response.data.data.map(transformItem)
        totalItems.value = response.data.pagination?.total || response.data.data.length
        totalPages.value = response.data.pagination?.totalPages || Math.ceil(totalItems.value / pageSize)
      } else {
        throw new Error(response.data.message || 'Error al obtener los datos')
      }

    } catch (err) {
      handleError(err)
      items.value = []
    } finally {
      loading.value = false
    }
  }

  // Obtener item por ID
  const fetchItem = async (id) => {
    try {
      loading.value = true
      error.value = null

      const response = await api.get(`${apiEndpoint}/${id}`)

      if (response.data.success) {
        currentItem.value = transformItem(response.data.data)
        return currentItem.value
      } else {
        throw new Error(response.data.message || 'Error al obtener el elemento')
      }

    } catch (err) {
      handleError(err)
      currentItem.value = null
      return null
    } finally {
      loading.value = false
    }
  }

  // Crear nuevo item
  const createItem = async (itemData) => {
    try {
      creating.value = true
      error.value = null

      // Validar datos
      if (!validateItem(itemData)) {
        throw new Error('Datos de validación incorrectos')
      }

      const response = await api.post(apiEndpoint, itemData)

      if (response.data.success) {
        const newItem = transformItem(response.data.data)
        items.value.unshift(newItem)
        currentItem.value = newItem
        return newItem
      } else {
        throw new Error(response.data.message || 'Error al crear el elemento')
      }

    } catch (err) {
      handleError(err)
      throw err
    } finally {
      creating.value = false
    }
  }

  // Actualizar item
  const updateItem = async (id, itemData) => {
    try {
      updating.value = true
      error.value = null

      // Validar datos
      if (!validateItem(itemData)) {
        throw new Error('Datos de validación incorrectos')
      }

      const response = await api.put(`${apiEndpoint}/${id}`, itemData)

      if (response.data.success) {
        const updatedItem = transformItem(response.data.data)
        const index = items.value.findIndex(item => item.id === id)
        if (index !== -1) {
          items.value[index] = updatedItem
        }
        currentItem.value = updatedItem
        return updatedItem
      } else {
        throw new Error(response.data.message || 'Error al actualizar el elemento')
      }

    } catch (err) {
      handleError(err)
      throw err
    } finally {
      updating.value = false
    }
  }

  // Eliminar item (soft delete)
  const deleteItem = async (id) => {
    try {
      deleting.value = true
      error.value = null

      const response = await api.patch(`${apiEndpoint}/${id}/disable`)

      if (response.data.success) {
        const index = items.value.findIndex(item => item.id === id)
        if (index !== -1) {
          items.value[index] = { ...items.value[index], activo: false }
        }
        return true
      } else {
        throw new Error(response.data.message || 'Error al eliminar el elemento')
      }

    } catch (err) {
      handleError(err)
      throw err
    } finally {
      deleting.value = false
    }
  }

  // Búsqueda
  const search = (query) => {
    searchQuery.value = query
    currentPage.value = 1
    fetchItems()
  }

  // Filtrar
  const setFilters = (newFilters) => {
    filters.value = { ...filters.value, ...newFilters }
    currentPage.value = 1
    fetchItems()
  }

  // Limpiar filtros
  const clearFilters = () => {
    filters.value = {}
    searchQuery.value = ''
    currentPage.value = 1
    fetchItems()
  }

  // Ordenar
  const sort = (column, order = null) => {
    if (sortBy.value === column && !order) {
      sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortBy.value = column
      sortOrder.value = order || 'asc'
    }
    currentPage.value = 1
    fetchItems()
  }

  // Paginar
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      fetchItems()
    }
  }

  // Refrescar datos
  const refresh = () => {
    fetchItems()
  }

  // Limpiar estado
  const reset = () => {
    items.value = []
    currentItem.value = null
    error.value = null
    currentPage.value = 1
    totalItems.value = 0
    totalPages.value = 0
    searchQuery.value = ''
    filters.value = {}
  }

  return {
    // Estado
    items,
    currentItem,
    loading,
    creating,
    updating,
    deleting,
    error,
    isLoading,
    
    // Paginación
    currentPage,
    totalItems,
    totalPages,
    pagination,
    
    // Filtros y búsqueda
    searchQuery,
    filters,
    sortBy,
    sortOrder,
    
    // Métodos CRUD
    fetchItems,
    fetchItem,
    createItem,
    updateItem,
    deleteItem,
    
    // Utilidades
    search,
    setFilters,
    clearFilters,
    sort,
    goToPage,
    refresh,
    reset
  }
}