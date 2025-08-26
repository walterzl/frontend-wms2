<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center">
            <router-link
              to="/usuarios"
              class="flex items-center text-blue-600 hover:text-blue-700 mr-4"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Volver a Usuarios
            </router-link>
            <div>
              <h1 class="text-xl font-semibold text-gray-900">Detalle del Usuario</h1>
              <p class="text-sm text-gray-500">Información completa del usuario seleccionado</p>
            </div>
          </div>
          
          <div class="flex space-x-3">
            <button
              v-if="usuario"
              @click="editUsuario"
              class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Editar Usuario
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
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-md p-4">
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

      <!-- Información del usuario -->
      <div v-else-if="usuario" class="space-y-6">
        <!-- Información básica -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-5 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div class="flex-shrink-0">
                  <div class="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <span class="text-white font-medium text-lg">
                      {{ usuario.nombre_completo?.charAt(0)?.toUpperCase() || '?' }}
                    </span>
                  </div>
                </div>
                <div class="ml-4">
                  <h2 class="text-lg font-medium text-gray-900">{{ usuario.nombre_completo }}</h2>
                  <p class="text-sm text-gray-500">@{{ usuario.nombre_usuario }}</p>
                </div>
              </div>
              <div class="flex items-center">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="usuario.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                >
                  {{ usuario.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </div>
            </div>
          </div>

          <div class="px-6 py-5">
            <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <!-- Información de contacto -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Email</dt>
                <dd class="mt-1 text-sm text-gray-900">{{ usuario.email }}</dd>
              </div>

              <!-- Rol -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Rol</dt>
                <dd class="mt-1">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="getRolColorClass(usuario.rol)">
                    {{ usuario.rol }}
                  </span>
                </dd>
              </div>

              <!-- Planta asignada -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Planta Asignada</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ usuario.planta_asignada || 'Sin asignar' }}
                </dd>
              </div>

              <!-- Estado -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Estado</dt>
                <dd class="mt-1">
                  <span
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                    :class="usuario.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                  >
                    {{ usuario.activo ? 'Usuario Activo' : 'Usuario Inactivo' }}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Información de fechas -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-5 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Información de Fechas</h3>
          </div>
          <div class="px-6 py-5">
            <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              <!-- Fecha de creación -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Fecha de Creación</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ formatDate(usuario.fecha_creacion) || 'No disponible' }}
                </dd>
              </div>

              <!-- Fecha de actualización -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Última Actualización</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  {{ formatDate(usuario.fecha_actualizacion) || 'No disponible' }}
                </dd>
              </div>

              <!-- Último acceso -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Último Acceso</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  <div class="flex items-center">
                    <span>{{ formatDate(usuario.ultimo_acceso) || 'Nunca' }}</span>
                    <div v-if="usuario.ultimo_acceso" class="ml-2">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            :class="getAccessStatusClass(usuario.ultimo_acceso)">
                        {{ getAccessStatus(usuario.ultimo_acceso) }}
                      </span>
                    </div>
                  </div>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Estadísticas y actividad -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-5 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Resumen de Actividad</h3>
          </div>
          <div class="px-6 py-5">
            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <!-- Operaciones realizadas -->
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2V9a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-500">Operaciones Frío</p>
                    <p class="text-2xl font-semibold text-gray-900">{{ estadisticas.operacionesFrio || 0 }}</p>
                  </div>
                </div>
              </div>

              <!-- Recepciones -->
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-500">Recepciones</p>
                    <p class="text-2xl font-semibold text-gray-900">{{ estadisticas.recepciones || 0 }}</p>
                  </div>
                </div>
              </div>

              <!-- Tarjas -->
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="flex items-center">
                  <div class="flex-shrink-0">
                    <svg class="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div class="ml-3">
                    <p class="text-sm font-medium text-gray-500">Tarjas</p>
                    <p class="text-2xl font-semibold text-gray-900">{{ estadisticas.tarjas || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Información adicional -->
        <div class="bg-white shadow rounded-lg">
          <div class="px-6 py-5 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Información del Sistema</h3>
          </div>
          <div class="px-6 py-5">
            <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <!-- ID del usuario -->
              <div>
                <dt class="text-sm font-medium text-gray-500">ID del Usuario</dt>
                <dd class="mt-1 text-sm font-mono text-gray-900">{{ usuario.id }}</dd>
              </div>

              <!-- Sesiones activas -->
              <div>
                <dt class="text-sm font-medium text-gray-500">Sesiones Activas</dt>
                <dd class="mt-1 text-sm text-gray-900">
                  <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                    {{ estadisticas.sesionesActivas || 0 }}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal de Editar Usuario -->
    <UsuarioForm
      v-if="showEditModal"
      :usuario="usuario"
      :is-editing="true"
      @close="closeEditModal"
      @saved="handleUsuarioSaved"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUsuarios } from '@/composables/useUsuarios'
import UsuarioForm from './UsuarioForm.vue'

const route = useRoute()
const router = useRouter()

// Composable
const { obtenerPorId, loading, error } = useUsuarios()

// Estado local
const usuario = ref(null)
const showEditModal = ref(false)
const estadisticas = ref({
  operacionesFrio: 0,
  recepciones: 0,
  tarjas: 0,
  sesionesActivas: 0
})

// Lifecycle
onMounted(async () => {
  await cargarUsuario()
})

// Métodos
const cargarUsuario = async () => {
  try {
    const usuarioId = route.params.id
    if (usuarioId) {
      const data = await obtenerPorId(usuarioId)
      usuario.value = data
      
      // Cargar estadísticas del usuario
      await cargarEstadisticas(usuarioId)
    }
  } catch (err) {
    console.error('Error cargando usuario:', err)
  }
}

const cargarEstadisticas = async (usuarioId) => {
  try {
    // Aquí deberías hacer las llamadas a las APIs correspondientes
    // Por ahora simularemos con datos estáticos
    estadisticas.value = {
      operacionesFrio: Math.floor(Math.random() * 100),
      recepciones: Math.floor(Math.random() * 50),
      tarjas: Math.floor(Math.random() * 200),
      sesionesActivas: Math.floor(Math.random() * 3)
    }
  } catch (err) {
    console.error('Error cargando estadísticas:', err)
  }
}

const editUsuario = () => {
  showEditModal.value = true
}

const closeEditModal = () => {
  showEditModal.value = false
}

const handleUsuarioSaved = (usuarioActualizado) => {
  usuario.value = { ...usuario.value, ...usuarioActualizado }
  closeEditModal()
}

// Utilidades
const formatDate = (date) => {
  if (!date) return null
  return new Date(date).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getRolColorClass = (rol) => {
  const rolClasses = {
    'admin': 'bg-purple-100 text-purple-800',
    'supervisor': 'bg-blue-100 text-blue-800',
    'operador': 'bg-green-100 text-green-800',
    'default': 'bg-gray-100 text-gray-800'
  }
  return rolClasses[rol] || rolClasses.default
}

const getAccessStatus = (lastAccess) => {
  if (!lastAccess) return 'Nunca'
  
  const now = new Date()
  const accessDate = new Date(lastAccess)
  const diffHours = Math.floor((now - accessDate) / (1000 * 60 * 60))
  
  if (diffHours < 24) return 'Reciente'
  if (diffHours < 168) return 'Esta semana' // 7 days
  if (diffHours < 720) return 'Este mes' // 30 days
  return 'Hace tiempo'
}

const getAccessStatusClass = (lastAccess) => {
  if (!lastAccess) return 'bg-gray-100 text-gray-800'
  
  const now = new Date()
  const accessDate = new Date(lastAccess)
  const diffHours = Math.floor((now - accessDate) / (1000 * 60 * 60))
  
  if (diffHours < 24) return 'bg-green-100 text-green-800'
  if (diffHours < 168) return 'bg-blue-100 text-blue-800'
  if (diffHours < 720) return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}
</script>