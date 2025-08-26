<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center">
            <router-link
              to="/proveedores"
              class="flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver a Proveedores
            </router-link>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">
                {{ proveedor ? proveedor.nombre : 'Proveedor' }}
              </h1>
              <p class="text-sm text-gray-500">
                {{ proveedor ? `ID: ${proveedor.id}` : 'Cargando información...' }}
              </p>
            </div>
          </div>
          
          <div v-if="proveedor" class="flex space-x-2">
            <button
              @click="editProveedor"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editar Proveedor
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenido principal -->
    <main class="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <!-- Estado de carga -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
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

      <!-- Contenido del proveedor -->
      <div v-else-if="proveedor" class="space-y-6">
        <!-- Información Principal -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-medium text-gray-900">Información del Proveedor</h2>
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                :class="proveedor.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ proveedor.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>
          
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <!-- ID -->
              <div>
                <label class="block text-sm font-medium text-gray-500">ID</label>
                <p class="mt-1 text-lg font-mono text-gray-900">#{{ proveedor.id }}</p>
              </div>

              <!-- Nombre -->
              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-500">Nombre del Proveedor</label>
                <p class="mt-1 text-lg text-gray-900 font-medium">{{ proveedor.nombre }}</p>
              </div>
            </div>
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
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(proveedor.fecha_creacion) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Última Actualización</label>
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(proveedor.fecha_actualizacion) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Estadísticas y Operaciones -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Operaciones Relacionadas (placeholder) -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Operaciones Relacionadas</h2>
            </div>
            <div class="px-6 py-4">
              <div class="text-center py-8 text-gray-500">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p class="mt-2 text-sm">Información de operaciones disponible próximamente</p>
              </div>
            </div>
          </div>

          <!-- Historial de Recepciones (placeholder) -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Historial de Recepciones</h2>
            </div>
            <div class="px-6 py-4">
              <div class="text-center py-8 text-gray-500">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p class="mt-2 text-sm">Historial de recepciones disponible próximamente</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Proveedor no encontrado -->
      <div v-else class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">Proveedor no encontrado</h3>
        <p class="mt-1 text-sm text-gray-500">
          El proveedor solicitado no existe o ha sido eliminado.
        </p>
        <div class="mt-6">
          <router-link
            to="/proveedores"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Volver a Proveedores
          </router-link>
        </div>
      </div>
    </main>

    <!-- Modal de Edición -->
    <ProveedorFormModal
      v-if="showEditModal"
      :proveedor="proveedor"
      :is-editing="true"
      @close="closeEditModal"
      @saved="handleProveedorSaved"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProveedorFormModal from '@/components/proveedores/ProveedorFormModal.vue'

const route = useRoute()
const router = useRouter()

// Estado reactivo
const proveedor = ref(null)
const loading = ref(false)
const error = ref('')
const showEditModal = ref(false)

// API Base URL
const API_BASE = 'http://localhost:3000/WMS'

// Métodos
const loadProveedor = async (id) => {
  try {
    loading.value = true
    error.value = ''
    
    const response = await fetch(`${API_BASE}/proveedores/${id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Proveedor no encontrado')
      }
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      proveedor.value = data.data
    } else {
      throw new Error(data.message || 'Error obteniendo proveedor')
    }
  } catch (err) {
    console.error('Error cargando proveedor:', err)
    error.value = err.message
    
    // Si es un error 404, redirigir después de un momento
    if (err.message === 'Proveedor no encontrado') {
      setTimeout(() => {
        router.push('/proveedores')
      }, 3000)
    }
  } finally {
    loading.value = false
  }
}

const editProveedor = async () => {
  if (!proveedor.value) return
  
  try {
    loading.value = true
    error.value = ''
    
    // Obtener datos frescos antes de editar
    const response = await fetch(`${API_BASE}/proveedores/${proveedor.value.id}`, {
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
      proveedor.value = data.data
      showEditModal.value = true
    } else {
      throw new Error(data.message || 'Error obteniendo proveedor')
    }
  } catch (err) {
    console.error('Error cargando proveedor para editar:', err)
    error.value = 'Error cargando proveedor para editar: ' + err.message
  } finally {
    loading.value = false
  }
}

const closeEditModal = () => {
  showEditModal.value = false
}

const handleProveedorSaved = (updatedProveedor) => {
  proveedor.value = updatedProveedor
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
  const proveedorId = route.params.id
  if (proveedorId) {
    loadProveedor(proveedorId)
  } else {
    error.value = 'ID de proveedor no proporcionado'
  }
})
</script>