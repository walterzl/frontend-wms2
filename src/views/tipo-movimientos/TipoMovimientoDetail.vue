<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center">
            <router-link
              to="/tipo-movimientos"
              class="flex items-center text-indigo-600 hover:text-indigo-700 mr-4"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver a Tipos de Movimiento
            </router-link>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">
                {{ tipoMovimiento ? tipoMovimiento.nombre : 'Tipo de Movimiento' }}
              </h1>
              <p class="text-sm text-gray-500">
                {{ tipoMovimiento ? `ID: ${tipoMovimiento.id}` : 'Cargando información...' }}
              </p>
            </div>
          </div>
          
          <div v-if="tipoMovimiento" class="flex space-x-2">
            <button
              @click="editTipoMovimiento"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editar Tipo
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <!-- Estado de carga -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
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

      <!-- Contenido del tipo de movimiento -->
      <div v-else-if="tipoMovimiento" class="space-y-6">
        <!-- Información Principal -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-medium text-gray-900">Información del Tipo de Movimiento</h2>
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                :class="tipoMovimiento.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ tipoMovimiento.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>
          
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <!-- ID -->
              <div>
                <label class="block text-sm font-medium text-gray-500">ID</label>
                <p class="mt-1 text-lg font-mono text-gray-900">#{{ tipoMovimiento.id }}</p>
              </div>

              <!-- Nombre -->
              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-500">Nombre del Tipo</label>
                <p class="mt-1 text-lg text-gray-900 font-medium">{{ tipoMovimiento.nombre }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Descripción -->
        <div v-if="tipoMovimiento.descripcion" class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Descripción</h2>
          </div>
          <div class="px-6 py-4">
            <p class="text-gray-700 leading-relaxed">{{ tipoMovimiento.descripcion }}</p>
          </div>
        </div>

        <!-- Información de Sistema -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Información del Sistema</h2>
          </div>
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label class="block text-sm font-medium text-gray-500">Fecha de Creación</label>
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(tipoMovimiento.fecha_creacion) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Última Actualización</label>
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(tipoMovimiento.fecha_actualizacion) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Configuración y Uso -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Trazabilidad Relacionada (placeholder) -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Trazabilidad Relacionada</h2>
            </div>
            <div class="px-6 py-4">
              <div class="text-center py-8 text-gray-500">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                <p class="mt-2 text-sm">Operaciones de trazabilidad disponibles próximamente</p>
              </div>
            </div>
          </div>

          <!-- Configuración de Uso -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Configuración</h2>
            </div>
            <div class="px-6 py-4">
              <div class="space-y-4">
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-indigo-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <span class="text-sm font-medium text-gray-900">Trazabilidad</span>
                  </div>
                  <span class="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">Habilitado</span>
                </div>
                
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center">
                    <svg class="h-5 w-5 text-indigo-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span class="text-sm font-medium text-gray-900">Reportes</span>
                  </div>
                  <span class="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">Habilitado</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tipo de movimiento no encontrado -->
      <div v-else class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">Tipo de movimiento no encontrado</h3>
        <p class="mt-1 text-sm text-gray-500">
          El tipo de movimiento solicitado no existe o ha sido eliminado.
        </p>
        <div class="mt-6">
          <router-link
            to="/tipo-movimientos"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Volver a Tipos de Movimiento
          </router-link>
        </div>
      </div>
    </main>

    <!-- Modal de Edición -->
    <TipoMovimientoFormModal
      v-if="showEditModal"
      :tipo-movimiento="tipoMovimiento"
      :is-editing="true"
      @close="closeEditModal"
      @saved="handleTipoMovimientoSaved"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TipoMovimientoFormModal from '@/components/tipo-movimientos/TipoMovimientoFormModal.vue'

const route = useRoute()
const router = useRouter()

// Estado reactivo
const tipoMovimiento = ref(null)
const loading = ref(false)
const error = ref('')
const showEditModal = ref(false)

// API Base URL
const API_BASE = 'http://localhost:3000/WMS'

// Métodos
const loadTipoMovimiento = async (id) => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await fetch(`${API_BASE}/tipo-movimientos-app/${id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Tipo de movimiento no encontrado')
      }
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      tipoMovimiento.value = data.data
    } else {
      throw new Error(data.message || 'Error obteniendo tipo de movimiento')
    }
  } catch (err) {
    console.error('Error cargando tipo de movimiento:', err)
    error.value = err.message
    
    // Si es un error 404, redirigir después de un momento
    if (err.message === 'Tipo de movimiento no encontrado') {
      setTimeout(() => {
        router.push('/tipo-movimientos')
      }, 3000)
    }
  } finally {
    loading.value = false
  }
}

const editTipoMovimiento = async () => {
  if (!tipoMovimiento.value) return
  
  try {
    loading.value = true
    error.value = ''
    
    // Obtener datos frescos antes de editar
    const response = await fetch(`${API_BASE}/tipo-movimientos-app/${tipoMovimiento.value.id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      // Actualizar datos locales y abrir modal de edición
      tipoMovimiento.value = data.data
      showEditModal.value = true
    } else {
      throw new Error(data.message || 'Error obteniendo tipo de movimiento')
    }
  } catch (err) {
    console.error('Error cargando tipo de movimiento para editar:', err)
    error.value = 'Error cargando tipo de movimiento para editar: ' + err.message
  } finally {
    loading.value = false
  }
}

const closeEditModal = () => {
  showEditModal.value = false
}

const handleTipoMovimientoSaved = (updatedTipoMovimiento) => {
  tipoMovimiento.value = updatedTipoMovimiento
  closeEditModal()
}

const formatDate = (dateString) => {
  if (!dateString) return 'No disponible'
  
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  } catch (error) {
    return 'Fecha inválida'
  }
}

// Lifecycle
onMounted(() => {
  const tipoMovimientoId = route.params.id
  if (tipoMovimientoId) {
    loadTipoMovimiento(tipoMovimientoId)
  } else {
    error.value = 'ID de tipo de movimiento no proporcionado'
  }
})
</script>