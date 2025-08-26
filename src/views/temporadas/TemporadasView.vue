<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center">
            <router-link
              to="/dashboard"
              class="flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver al Dashboard
            </router-link>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">Gestión de Temporadas</h1>
              <p class="text-sm text-gray-500">Administra las temporadas del sistema WMS</p>
            </div>
          </div>
          
          <button
            @click="openCreateModal"
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Nueva Temporada
          </button>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <!-- Filtros y búsqueda -->
      <div class="mb-6 bg-white p-4 rounded-lg shadow-sm">
        <div class="flex flex-wrap gap-4 items-center">
          <div class="flex-1 min-w-64">
            <label for="search" class="sr-only">Buscar</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                id="search"
                v-model="searchQuery"
                type="text"
                placeholder="Buscar por nombre..."
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
              />
            </div>
          </div>
          
          <select
            v-model="selectedEstado"
            class="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
          >
            <option value="">Todos los estados</option>
            <option value="activa">Temporada Activa</option>
            <option value="inactiva">Temporada Inactiva</option>
            <option value="vigente">Vigente</option>
            <option value="vencida">Vencida</option>
          </select>
          
          <button
            @click="loadTemporadas"
            :disabled="loading"
            class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
          >
            <svg v-if="!loading" class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <svg v-else class="animate-spin h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ loading ? 'Cargando...' : 'Actualizar' }}
          </button>
        </div>
      </div>

      <!-- Estado de carga -->
      <div v-if="loading && temporadas.length === 0" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">Error</h3>
            <div class="mt-2 text-sm text-red-700">{{ error }}</div>
          </div>
        </div>
      </div>

      <!-- Lista vacía -->
      <div v-else-if="filteredTemporadas.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No hay temporadas</h3>
        <p class="mt-1 text-sm text-gray-500">
          {{ searchQuery ? 'No se encontraron temporadas con ese criterio de búsqueda.' : 'Comienza creando tu primera temporada.' }}
        </p>
        <div class="mt-6" v-if="!searchQuery">
          <button
            @click="openCreateModal"
            type="button"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Crear Temporada
          </button>
        </div>
      </div>

      <!-- Tabla de temporadas -->
      <div v-else class="bg-white shadow-sm rounded-lg overflow-hidden">
        <!-- Estadísticas -->
        <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div class="flex justify-between items-center">
            <p class="text-sm text-gray-700">
              Total: <span class="font-medium">{{ filteredTemporadas.length }}</span> temporadas
              <span v-if="searchQuery || selectedEstado">
                (filtradas de {{ temporadas.length }})
              </span>
            </p>
          </div>
        </div>

        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Período
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Vigencia
              </th>
              <th class="relative px-6 py-3"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="temporada in filteredTemporadas" :key="temporada.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                {{ temporada.id }}
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">{{ temporada.nombre }}</div>
                <div v-if="temporada.fecha_actualizacion" class="text-sm text-gray-500">
                  Actualizada: {{ formatDate(temporada.fecha_actualizacion) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <div>
                  <div v-if="temporada.fecha_inicio">Inicio: {{ formatDate(temporada.fecha_inicio) }}</div>
                  <div v-if="temporada.fecha_fin">Fin: {{ formatDate(temporada.fecha_fin) }}</div>
                  <div v-if="!temporada.fecha_inicio && !temporada.fecha_fin" class="text-gray-400">Sin fechas definidas</div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="temporada.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                >
                  {{ temporada.activo ? 'Activa' : 'Inactiva' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="getVigenciaClass(temporada)"
                >
                  {{ getVigenciaText(temporada) }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewTemporada(temporada)"
                    class="text-indigo-600 hover:text-indigo-900 transition-colors"
                    title="Ver detalles completos (nueva página)"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button
                    @click="editTemporada(temporada)"
                    class="text-blue-600 hover:text-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Editar temporada"
                    :disabled="loading"
                  >
                    <svg v-if="!loading" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <svg v-else class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </button>
                  <button
                    @click="toggleTemporadaStatus(temporada)"
                    :class="[
                      'inline-flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
                      temporada.activo
                        ? 'text-red-600 hover:text-white hover:bg-red-600 focus:ring-red-500'
                        : 'text-green-600 hover:text-white hover:bg-green-600 focus:ring-green-500'
                    ]"
                    :title="temporada.activo ? 'Desactivar temporada' : 'Activar temporada'"
                    :disabled="loadingAction === temporada.id"
                  >
                    <svg v-if="loadingAction === temporada.id" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <svg v-else-if="temporada.activo" class="h-4 w-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
                    </svg>
                    <svg v-else class="h-4 w-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- Modal de Crear/Editar Temporada -->
    <TemporadaFormModal
      v-if="showFormModal"
      :temporada="selectedTemporada"
      :is-editing="isEditing"
      @close="closeFormModal"
      @saved="handleTemporadaSaved"
    />

    <!-- Modal de Detalle Temporada -->
    <TemporadaDetailModal
      v-if="showDetailModal"
      :temporada="selectedTemporada"
      @close="closeDetailModal"
      @edit="editFromDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTemporadas } from '@/composables/useTemporadas'
import TemporadaFormModal from './TemporadaForm.vue'
import TemporadaDetailModal from './TemporadaDetailModal.vue'

const router = useRouter()

// Usar el composable de temporadas
const {
  temporadas,
  loading,
  error,
  obtenerTodos,
  obtenerPorId,
  actualizar,
  desactivar,
  activar,
  isActionLoading,
  limpiarError
} = useTemporadas()

// Estado local de la vista
const searchQuery = ref('')
const selectedEstado = ref('')
const loadingAction = ref(null) // Para compatibilidad con template existente

// Modales
const showFormModal = ref(false)
const showDetailModal = ref(false)
const selectedTemporada = ref(null)
const isEditing = ref(false)

// Lifecycle
onMounted(() => {
  loadTemporadas()
})

// Computed
const filteredTemporadas = computed(() => {
  let filtered = temporadas.value

  // Filtrar por búsqueda
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      temporada =>
        temporada.nombre.toLowerCase().includes(query)
    )
  }

  // Filtrar por estado
  if (selectedEstado.value) {
    if (selectedEstado.value === 'activa') {
      filtered = filtered.filter(t => t.activo)
    } else if (selectedEstado.value === 'inactiva') {
      filtered = filtered.filter(t => !t.activo)
    } else if (selectedEstado.value === 'vigente') {
      const now = new Date()
      filtered = filtered.filter(t => {
        const inicio = t.fecha_inicio ? new Date(t.fecha_inicio) : null
        const fin = t.fecha_fin ? new Date(t.fecha_fin) : null
        return (!inicio || inicio <= now) && (!fin || fin >= now)
      })
    } else if (selectedEstado.value === 'vencida') {
      const now = new Date()
      filtered = filtered.filter(t => {
        const fin = t.fecha_fin ? new Date(t.fecha_fin) : null
        return fin && fin < now
      })
    }
  }

  return filtered
})

// Métodos
const loadTemporadas = async () => {
  try {
    limpiarError()
    await obtenerTodos()
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const viewTemporada = (temporada) => {
  // Navegar a la ruta de detalle usando el ID
  router.push(`/temporadas/${temporada.id}`)
}

const editTemporada = async (temporada) => {
  try {
    limpiarError()

    // Obtener datos frescos del backend antes de editar
    const freshTemporada = await obtenerPorId(temporada.id)
    selectedTemporada.value = { ...freshTemporada }
    isEditing.value = true
    showFormModal.value = true
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const editFromDetail = (temporada) => {
  closeDetailModal()
  editTemporada(temporada)
}

const openCreateModal = () => {
  selectedTemporada.value = null
  isEditing.value = false
  showFormModal.value = true
}

const closeFormModal = () => {
  showFormModal.value = false
  selectedTemporada.value = null
  isEditing.value = false
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedTemporada.value = null
}

const handleTemporadaSaved = (temporada) => {
  // El composable ya maneja la actualización local
  // Solo necesitamos cerrar el modal y actualizar si es necesario
  closeFormModal()

  // Si es una edición, actualizar la vista
  if (isEditing.value) {
    loadTemporadas()
  }
}

const toggleTemporadaStatus = async (temporada) => {
  const action = temporada.activo ? 'desactivar' : 'activar'
  if (!confirm(`¿Estás seguro de que deseas ${action} esta temporada?`)) {
    return
  }

  try {
    limpiarError()
    loadingAction.value = temporada.id // Para compatibilidad con template

    if (temporada.activo) {
      await desactivar(temporada.id)
      console.log(`Temporada ${temporada.nombre} desactivada exitosamente`)
    } else {
      // Para activar, necesitamos pasar los datos de la temporada
      await activar(temporada.id, {
        nombre: temporada.nombre,
        fecha_inicio: temporada.fecha_inicio,
        fecha_fin: temporada.fecha_fin
      })
      console.log(`Temporada ${temporada.nombre} activada exitosamente`)
    }
  } catch (err) {
    // El error ya está manejado en el composable
  } finally {
    loadingAction.value = null
  }
}

// Utilidades
const formatDate = (date) => {
  if (!date) return 'No definida'
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getVigenciaText = (temporada) => {
  const now = new Date()
  const inicio = temporada.fecha_inicio ? new Date(temporada.fecha_inicio) : null
  const fin = temporada.fecha_fin ? new Date(temporada.fecha_fin) : null

  if (!inicio && !fin) {
    return 'Sin fechas'
  }

  if (inicio && inicio > now) {
    return 'Futura'
  }

  if (fin && fin < now) {
    return 'Vencida'
  }

  if ((!inicio || inicio <= now) && (!fin || fin >= now)) {
    return 'Vigente'
  }

  return 'Indefinida'
}

const getVigenciaClass = (temporada) => {
  const vigencia = getVigenciaText(temporada)
  
  const classes = {
    'Vigente': 'bg-green-100 text-green-800',
    'Vencida': 'bg-red-100 text-red-800',
    'Futura': 'bg-blue-100 text-blue-800',
    'Sin fechas': 'bg-gray-100 text-gray-800',
    'Indefinida': 'bg-yellow-100 text-yellow-800'
  }
  
  return classes[vigencia] || 'bg-gray-100 text-gray-800'
}
</script>