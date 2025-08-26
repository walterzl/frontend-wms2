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
              <h1 class="text-xl font-semibold text-gray-900">Gestión de Usuarios</h1>
              <p class="text-sm text-gray-500">Administra los usuarios del sistema WMS</p>
            </div>
          </div>
          
          <button
            @click="openCreateModal"
            class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Nuevo Usuario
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
                placeholder="Buscar por usuario, nombre o email..."
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              />
            </div>
          </div>
          
          <select
            v-model="selectedRol"
            class="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">Todos los roles</option>
            <option v-for="rol in rolesUnicos" :key="rol" :value="rol">
              {{ rol }}
            </option>
          </select>
          
          <select
            v-model="selectedPlanta"
            class="block w-48 px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">Todas las plantas</option>
            <option v-for="planta in plantasUnicas" :key="planta" :value="planta">
              {{ planta }}
            </option>
          </select>
          
          <button
            @click="loadUsuarios"
            :disabled="loading"
            class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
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
      <div v-if="loading && usuarios.length === 0" class="flex justify-center py-12">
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

      <!-- Lista vacía -->
      <div v-else-if="filteredUsuarios.length === 0" class="text-center py-12">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No hay usuarios</h3>
        <p class="mt-1 text-sm text-gray-500">
          {{ searchQuery ? 'No se encontraron usuarios con ese criterio de búsqueda.' : 'Comienza creando tu primer usuario.' }}
        </p>
        <div class="mt-6" v-if="!searchQuery">
          <button
            @click="openCreateModal"
            type="button"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Crear Usuario
          </button>
        </div>
      </div>

      <!-- Tabla de usuarios -->
      <div v-else class="bg-white shadow-sm rounded-lg overflow-hidden">
        <!-- Estadísticas -->
        <div class="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <div class="flex justify-between items-center">
            <p class="text-sm text-gray-700">
              Total: <span class="font-medium">{{ filteredUsuarios.length }}</span> usuarios
              <span v-if="searchQuery || selectedRol || selectedPlanta">
                (filtrados de {{ usuarios.length }})
              </span>
            </p>
          </div>
        </div>

        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usuario
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Nombre Completo
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Planta
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th class="relative px-6 py-3"><span class="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="usuario in filteredUsuarios" :key="usuario.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                {{ usuario.nombre_usuario }}
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">{{ usuario.nombre_completo }}</div>
                <div v-if="usuario.ultimo_acceso" class="text-sm text-gray-500">
                  Último acceso: {{ formatDate(usuario.ultimo_acceso) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ usuario.email }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="getRolColorClass(usuario.rol)">
                  {{ usuario.rol }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {{ usuario.planta_asignada || 'Sin asignar' }}
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="usuario.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                >
                  {{ usuario.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex space-x-2">
                  <button
                    @click="viewUsuario(usuario)"
                    class="text-indigo-600 hover:text-indigo-900 transition-colors"
                    title="Ver detalles completos (nueva página)"
                  >
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                  <button
                    @click="editUsuario(usuario)"
                    class="text-blue-600 hover:text-blue-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Editar usuario"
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
                    @click="toggleUsuarioStatus(usuario)"
                    :class="[
                      'inline-flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 ease-in-out transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
                      usuario.activo
                        ? 'text-red-600 hover:text-white hover:bg-red-600 focus:ring-red-500'
                        : 'text-green-600 hover:text-white hover:bg-green-600 focus:ring-green-500'
                    ]"
                    :title="usuario.activo ? 'Desactivar usuario' : 'Activar usuario'"
                    :disabled="loadingAction === usuario.id"
                  >
                    <svg v-if="loadingAction === usuario.id" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <svg v-else-if="usuario.activo" class="h-4 w-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

    <!-- Modal de Crear/Editar Usuario -->
    <UsuarioFormModal
      v-if="showFormModal"
      :usuario="selectedUsuario"
      :is-editing="isEditing"
      @close="closeFormModal"
      @saved="handleUsuarioSaved"
    />

    <!-- Modal de Detalle Usuario -->
    <UsuarioDetailModal
      v-if="showDetailModal"
      :usuario="selectedUsuario"
      @close="closeDetailModal"
      @edit="editFromDetail"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUsuarios } from '@/composables/useUsuarios'
import UsuarioFormModal from './UsuarioForm.vue'
import UsuarioDetailModal from './UsuarioDetail.vue'

const router = useRouter()

// Usar el composable de usuarios
const {
  usuarios,
  loading,
  error,
  obtenerTodos,
  obtenerPorId,
  actualizar,
  desactivar,
  activar,
  isActionLoading,
  limpiarError
} = useUsuarios()

// Estado local de la vista
const searchQuery = ref('')
const selectedRol = ref('')
const selectedPlanta = ref('')
const loadingAction = ref(null) // Para compatibilidad con template existente

// Modales
const showFormModal = ref(false)
const showDetailModal = ref(false)
const selectedUsuario = ref(null)
const isEditing = ref(false)

// Lifecycle
onMounted(() => {
  loadUsuarios()
})

// Computed
const filteredUsuarios = computed(() => {
  let filtered = usuarios.value

  // Filtrar por búsqueda
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      usuario =>
        usuario.nombre_usuario.toLowerCase().includes(query) ||
        usuario.nombre_completo.toLowerCase().includes(query) ||
        usuario.email.toLowerCase().includes(query)
    )
  }

  // Filtrar por rol
  if (selectedRol.value) {
    filtered = filtered.filter(usuario => usuario.rol === selectedRol.value)
  }

  // Filtrar por planta
  if (selectedPlanta.value) {
    filtered = filtered.filter(usuario => usuario.planta_asignada === selectedPlanta.value)
  }

  return filtered
})

const rolesUnicos = computed(() => {
  const roles = usuarios.value
    .map(u => u.rol)
    .filter(r => r)
    .filter((r, index, arr) => arr.indexOf(r) === index)
  return roles.sort()
})

const plantasUnicas = computed(() => {
  const plantas = usuarios.value
    .map(u => u.planta_asignada)
    .filter(p => p)
    .filter((p, index, arr) => arr.indexOf(p) === index)
  return plantas.sort()
})

// Métodos
const loadUsuarios = async () => {
  try {
    limpiarError()
    await obtenerTodos()
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const viewUsuario = (usuario) => {
  // Navegar a la ruta de detalle usando el ID
  router.push(`/usuarios/${usuario.id}`)
}

const editUsuario = async (usuario) => {
  try {
    limpiarError()

    // Obtener datos frescos del backend antes de editar
    const freshUsuario = await obtenerPorId(usuario.id)
    selectedUsuario.value = { ...freshUsuario }
    isEditing.value = true
    showFormModal.value = true
  } catch (err) {
    // El error ya está manejado en el composable
  }
}

const editFromDetail = (usuario) => {
  closeDetailModal()
  editUsuario(usuario)
}

const openCreateModal = () => {
  selectedUsuario.value = null
  isEditing.value = false
  showFormModal.value = true
}

const closeFormModal = () => {
  showFormModal.value = false
  selectedUsuario.value = null
  isEditing.value = false
}

const closeDetailModal = () => {
  showDetailModal.value = false
  selectedUsuario.value = null
}

const handleUsuarioSaved = (usuario) => {
  // El composable ya maneja la actualización local
  // Solo necesitamos cerrar el modal y actualizar si es necesario
  closeFormModal()

  // Si es una edición, actualizar la vista
  if (isEditing.value) {
    loadUsuarios()
  }
}

const toggleUsuarioStatus = async (usuario) => {
  const action = usuario.activo ? 'desactivar' : 'activar'
  if (!confirm(`¿Estás seguro de que deseas ${action} este usuario?`)) {
    return
  }

  try {
    limpiarError()
    loadingAction.value = usuario.id // Para compatibilidad con template

    if (usuario.activo) {
      await desactivar(usuario.id)
      console.log(`Usuario ${usuario.nombre_usuario} desactivado exitosamente`)
    } else {
      // Para activar, necesitamos pasar los datos del usuario
      await activar(usuario.id, {
        nombre_usuario: usuario.nombre_usuario,
        nombre_completo: usuario.nombre_completo,
        email: usuario.email,
        planta_asignada: usuario.planta_asignada,
        rol: usuario.rol
      })
      console.log(`Usuario ${usuario.nombre_usuario} activado exitosamente`)
    }
  } catch (err) {
    // El error ya está manejado en el composable
  } finally {
    loadingAction.value = null
  }
}

// Utilidades
const formatDate = (date) => {
  if (!date) return 'Nunca'
  return new Date(date).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'short',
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
</script>