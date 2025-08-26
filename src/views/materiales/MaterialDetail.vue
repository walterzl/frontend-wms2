<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center">
            <router-link
              to="/materiales"
              class="flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver a Materiales
            </router-link>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">
                {{ material ? material.nombre_material : 'Material' }}
              </h1>
              <p class="text-sm text-gray-500">
                {{ material ? `Código: ${material.codigo_ranco}` : 'Cargando información...' }}
              </p>
            </div>
          </div>
          
          <div v-if="material" class="flex space-x-2">
            <button
              @click="editMaterial"
              class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editar Material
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

      <!-- Contenido del material -->
      <div v-else-if="material" class="space-y-6">
        <!-- Información Principal -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-medium text-gray-900">Información del Material</h2>
              <span
                class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                :class="material.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ material.activo ? 'Activo' : 'Inactivo' }}
              </span>
            </div>
          </div>
          
          <div class="px-6 py-4">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <!-- ID y Código -->
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-500">ID</label>
                  <p class="mt-1 text-lg font-mono text-gray-900">#{{ material.id }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Código Ranco</label>
                  <p class="mt-1 text-lg font-mono font-medium text-gray-900">{{ material.codigo_ranco }}</p>
                </div>
              </div>

              <!-- Nombre y Clasificación -->
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-500">Nombre del Material</label>
                  <p class="mt-1 text-lg text-gray-900 font-medium">{{ material.nombre_material }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Clasificación</label>
                  <div class="mt-1">
                    <span v-if="material.clasificacion" class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {{ material.clasificacion }}
                    </span>
                    <span v-else class="text-sm text-gray-400 italic">Sin clasificar</span>
                  </div>
                </div>
              </div>

              <!-- Unidad y Frío -->
              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-500">Unidad de Medida</label>
                  <p class="mt-1 text-lg text-gray-900">{{ material.unidad_medida || 'Sin definir' }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-500">Requiere Frío</label>
                  <div class="mt-1">
                    <span 
                      class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium"
                      :class="material.frio === 'Si' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'"
                    >
                      <svg v-if="material.frio === 'Si'" class="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                      </svg>
                      <svg v-else class="mr-2 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                      </svg>
                      {{ material.frio }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Descripción Adicional -->
        <div v-if="material.cod_nombre" class="bg-white shadow rounded-lg">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-lg font-medium text-gray-900">Descripción Adicional</h2>
          </div>
          <div class="px-6 py-4">
            <p class="text-gray-700 whitespace-pre-wrap">{{ material.cod_nombre }}</p>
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
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(material.fecha_creacion) }}</p>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-500">Última Actualización</label>
                <p class="mt-1 text-sm text-gray-900">{{ formatDate(material.fecha_actualizacion) }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Estadísticas y Operaciones -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Resumen de Stock (placeholder) -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Resumen de Stock</h2>
            </div>
            <div class="px-6 py-4">
              <div class="text-center py-8 text-gray-500">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p class="mt-2 text-sm">Información de stock disponible próximamente</p>
              </div>
            </div>
          </div>

          <!-- Operaciones Recientes (placeholder) -->
          <div class="bg-white shadow rounded-lg">
            <div class="px-6 py-4 border-b border-gray-200">
              <h2 class="text-lg font-medium text-gray-900">Operaciones Recientes</h2>
            </div>
            <div class="px-6 py-4">
              <div class="text-center py-8 text-gray-500">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p class="mt-2 text-sm">Historial de operaciones disponible próximamente</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Material no encontrado -->
      <div v-else class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">Material no encontrado</h3>
        <p class="mt-1 text-sm text-gray-500">
          El material solicitado no existe o ha sido eliminado.
        </p>
        <div class="mt-6">
          <router-link
            to="/materiales"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Volver a Materiales
          </router-link>
        </div>
      </div>
    </main>

    <!-- Modal de Edición -->
    <MaterialFormModal
      v-if="showEditModal"
      :material="material"
      :is-editing="true"
      @close="closeEditModal"
      @saved="handleMaterialSaved"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MaterialFormModal from '@/components/materials/MaterialFormModal.vue'

const route = useRoute()
const router = useRouter()

// Estado reactivo
const material = ref(null)
const loading = ref(false)
const error = ref('')
const showEditModal = ref(false)

// API Base URL
const API_BASE = 'http://localhost:3000/WMS'

const loadMaterial = async (id) => {
  try {
    loading.value = true
    error.value = ''

    const response = await fetch(`${API_BASE}/materiales/${id}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Material no encontrado')
      }
      throw new Error(`Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()

    if (data.success) {
      material.value = data.data
    } else {
      throw new Error(data.message || 'Error obteniendo material')
    }
  } catch (err) {
    console.error('Error cargando material:', err)
    error.value = err.message

    // Si es un error 404, redirigir después de un momento
    if (err.message === 'Material no encontrado') {
      setTimeout(() => {
        router.push('/materiales')
      }, 3000)
    }
  } finally {
    loading.value = false
  }
}

const editMaterial = async () => {
  if (!material.value) return

  try {
    loading.value = true
    error.value = ''

    // Obtener datos frescos antes de editar
    const response = await fetch(`${API_BASE}/materiales/${material.value.id}`, {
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
      material.value = data.data
      showEditModal.value = true
    } else {
      throw new Error(data.message || 'Error obteniendo material')
    }
  } catch (err) {
    console.error('Error cargando material para editar:', err)
    error.value = 'Error cargando material para editar: ' + err.message
  } finally {
    loading.value = false
  }
}

const closeEditModal = () => {
  showEditModal.value = false
}

const handleMaterialSaved = (updatedMaterial) => {
  material.value = updatedMaterial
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
  const materialId = route.params.id
  if (materialId) {
    loadMaterial(materialId)
  } else {
    error.value = 'ID de material no proporcionado'
  }
})
</script>