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
              <h1 class="text-xl font-semibold text-gray-900">Gestión de Ubicaciones</h1>
              <p class="text-sm text-gray-500">Administra las ubicaciones físicas del almacén</p>
            </div>
          </div>
          
          <button
            @click="openCreateModal"
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Nueva Ubicación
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
                placeholder="Buscar por nombre, planta o bodega..."
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
              />
            </div>
          </div>
          
          <select
            v-model="selectedPlanta"
            class="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
          >
            <option value="">Todas las plantas</option>
            <option v-for="planta in plantasUnicas" :key="planta" :value="planta">
              {{ planta }}
            </option>
          </select>
          
          <select
            v-model="selectedBodega"
            class="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
          >
            <option value="">Todas las bodegas</option>
            <option v-for="bodega in bodegasUnicas" :key="bodega" :value="bodega">
              {{ bodega }}
            </option>
          </select>
          
          <button
            @click="loadUbicaciones"
            :disabled="loading"
            class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50"
          >
            <svg v-if="!loading" class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <svg v-else class="animate-spin h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 818-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ loading ? 'Cargando...' : 'Actualizar' }}
          </button>
        </div>
      </div>

      <!-- Estado de carga -->
      <div v-if="loading && ubicaciones.length === 0" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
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
      <div v-else-if="filteredUbicaciones.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No hay ubicaciones</h3>
        <p class="mt-1 text-sm text-gray-500">
          {{ searchQuery || selectedPlanta || selectedBodega ? 'No se encontraron ubicaciones con esos criterios de búsqueda.' : 'Comienza creando tu primera ubicación.' }}
        </p>
        <div class="mt-6" v-if="!searchQuery && !selectedPlanta && !selectedBodega">
          <button
            @click="openCreateModal"
            type="button"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Crear Ubicación
          </button>
        </div>
      </div>

      <!-- Tabla de ubicaciones -->
      <div v-else class="bg-white shadow-sm rounded-lg overflow-hidden">
        <!-- Estadísticas -->
        <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div class="flex justify-between items-center">
            <p class="text-sm text-gray-700">
              Total: <span class="font-medium">{{ filteredUbicaciones.length }}</span> ubicaciones
              <span v-if="searchQuery || selectedPlanta || selectedBodega">
                (filtradas de {{ ubicaciones.length }})
              </span>
            </p>
            <div class="flex space-x-4 text-sm text-gray-500">
              <span>Activas: <span class="font-medium text-green-600">{{ ubicacionesActivas.length }}</span></span>
              <span>Plantas: <span class="font-medium text-blue-600">{{ plantasUnicas.length }}</span></span>
              <span>Bodegas: <span class="font-medium text-purple-600">{{ bodegasUnicas.length }}</span></span>
            </div>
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
                Planta
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Bodega/Depósito
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha Creación
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th class="relative px-6 py-3"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="ubicacion in filteredUbicaciones" :key="ubicacion.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 font-medium">
                {{ ubicacion.id }}
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">{{ ubicacion.nombre }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ ubicacion.planta }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ ubicacion.bodega_deposito }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ formatDateTime(ubicacion.fecha_creacion) }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="ubicacion.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                >
                  {{ ubicacion.activo ? 'Activa' : 'Inactiva' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewUbicacion(ubicacion)"
                    class="text-indigo-600 hover:text-indigo-900 transition-colors"
                    title="Ver detalles (modal)"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button
                    @click="editUbicacion(ubicacion)"
                    class="text-blue-600 hover:text-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Editar ubicación"
                    :disabled="loading"
                  >
                    <svg v-if="!loading" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <svg v-else class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 818-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </button>
                  <button
                    @click="toggleUbicacionStatus(ubicacion)"
                    :class="[
                      'inline-flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
                      ubicacion.activo
                        ? 'text-red-600 hover:text-white hover:bg-red-600 focus:ring-red-500'
                        : 'text-green-600 hover:text-white hover:bg-green-600 focus:ring-green-500'
                    ]"
                    :title="ubicacion.activo ? 'Desactivar ubicación' : 'Activar ubicación'"
                    :disabled="loadingAction === ubicacion.id"
                  >
                    <svg v-if="loadingAction === ubicacion.id" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 818-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <svg v-else-if="ubicacion.activo" class="h-4 w-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

    <!-- Modal de Crear/Editar Ubicación -->
    <UbicacionFormModal
      v-if="showFormModal"
      :ubicacion="selectedUbicacion"
      :is-editing="isEditing"
      @close="closeFormModal"
      @saved="handleUbicacionSaved"
    />

    <!-- Modal de Detalle Ubicación -->
    <UbicacionDetailModal
      v-if="showDetailModal"
      :ubicacion="selectedUbicacion"
      @close="closeDetailModal"
      @edit="editFromDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUbicaciones } from '@/composables/useUbicaciones'
import { formatDateTime } from '@/utils/helpers'
import UbicacionFormModal from './UbicacionForm.vue'
import UbicacionDetailModal from './UbicacionDetailModal.vue'

const router = useRouter()

// Usar el composable de ubicaciones
const {
  ubicaciones,
  loading,
  error,
  obtenerTodos,
  obtenerPorId,
  actualizar,
  desactivar,
  activar,
  isActionLoading,
  limpiarError,
  plantasUnicas,
  bodegasUnicas,
  ubicacionesActivas
} = useUbicaciones()

// Estado local de la vista
const searchQuery = ref('')
const selectedPlanta = ref('')
const selectedBodega = ref('')
const loadingAction = ref(null) // Para compatibilidad con template existente

// Modales
const showFormModal = ref(false)
const showDetailModal = ref(false)
const selectedUbicacion = ref(null)
const isEditing = ref(false)

// Lifecycle
onMounted(() => {
  loadUbicaciones()
})

// Computed - solo con campos que existen en el schema
const filteredUbicaciones = computed(() => {
  let filtered = ubicaciones.value

  // Filtrar por búsqueda - solo campos que existen
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      ubicacion =>
        ubicacion.nombre?.toLowerCase().includes(query) ||
        ubicacion.planta?.toLowerCase().includes(query) ||
        ubicacion.bodega_deposito?.toLowerCase().includes(query)
    )
  }

  // Filtrar por planta
  if (selectedPlanta.value) {
    filtered = filtered.filter(u => u.planta === selectedPlanta.value)
  }

  // Filtrar por bodega
  if (selectedBodega.value) {
    filtered = filtered.filter(u => u.bodega_deposito === selectedBodega.value)
  }

  return filtered
})

// Métodos
const loadUbicaciones = async () => {
  try {
    limpiarError()
    await obtenerTodos()
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const viewUbicacion = (ubicacion) => {
  selectedUbicacion.value = ubicacion
  showDetailModal.value = true
}

const editUbicacion = async (ubicacion) => {
  try {
    limpiarError()

    // Obtener datos frescos del backend antes de editar
    const freshUbicacion = await obtenerPorId(ubicacion.id)
    selectedUbicacion.value = { ...freshUbicacion }
    isEditing.value = true
    showFormModal.value = true
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const editFromDetail = (ubicacion) => {
  closeDetailModal()
  editUbicacion(ubicacion)
}

const openCreateModal = () => {
  selectedUbicacion.value = null
  isEditing.value = false
  showFormModal.value = true
}

const closeFormModal = () => {
  showFormModal.value = false
  selectedUbicacion.value = null
  isEditing.value = false
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedUbicacion.value = null
}

const handleUbicacionSaved = (ubicacion) => {
  // El composable ya maneja la actualización local
  // Solo necesitamos cerrar el modal y actualizar si es necesario
  closeFormModal()

  // Si es una edición, actualizar la vista
  if (isEditing.value) {
    loadUbicaciones()
  }
}

const toggleUbicacionStatus = async (ubicacion) => {
  const action = ubicacion.activo ? 'desactivar' : 'activar'
  if (!confirm(`¿Estás seguro de que deseas ${action} esta ubicación?`)) {
    return
  }

  try {
    limpiarError()
    loadingAction.value = ubicacion.id // Para compatibilidad con template

    if (ubicacion.activo) {
      await desactivar(ubicacion.id)
      console.log(`Ubicación ${ubicacion.nombre} desactivada exitosamente`)
    } else {
      // Para activar, solo necesitamos pasar los campos que existen
      await activar(ubicacion.id, {
        nombre: ubicacion.nombre,
        planta: ubicacion.planta,
        bodega_deposito: ubicacion.bodega_deposito
      })
      console.log(`Ubicación ${ubicacion.nombre} activada exitosamente`)
    }
  } catch (err) {
    // El error ya está manejado en el composable
  } finally {
    loadingAction.value = null
  }
}
</script>