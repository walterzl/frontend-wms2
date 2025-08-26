<template>
  <!-- Overlay del modal -->
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Overlay de fondo -->
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="$emit('close')"></div>

      <!-- Centrar el modal -->
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

      <!-- Contenido del modal -->
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full sm:p-6">
        <div>
          <!-- Header -->
          <div class="flex justify-between items-center mb-6">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <div class="h-10 w-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium text-lg">
                    {{ usuario?.nombre_completo?.charAt(0)?.toUpperCase() || '?' }}
                  </span>
                </div>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ usuario?.nombre_completo || 'Usuario' }}
                </h3>
                <p class="text-sm text-gray-500">@{{ usuario?.nombre_usuario }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                @click="$emit('edit', usuario)"
                class="text-blue-600 hover:text-blue-700 transition-colors"
                title="Editar usuario"
              >
                <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                @click="$emit('close')"
                type="button"
                class="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Información principal -->
          <div class="space-y-6">
            <!-- Información básica -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información Básica</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Email -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Email</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ usuario?.email || 'No especificado' }}</dd>
                  </div>

                  <!-- Rol -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Rol</dt>
                    <dd class="mt-1">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            :class="getRolColorClass(usuario?.rol)">
                        {{ usuario?.rol || 'Sin rol' }}
                      </span>
                    </dd>
                  </div>

                  <!-- Planta asignada -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Planta Asignada</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ usuario?.planta_asignada || 'Sin asignar' }}</dd>
                  </div>

                  <!-- Estado -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Estado</dt>
                    <dd class="mt-1">
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="usuario?.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ usuario?.activo ? 'Activo' : 'Inactivo' }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Información de fechas -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información de Fechas</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Fecha de creación -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Fecha de Creación</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDate(usuario?.fecha_creacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Fecha de actualización -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Última Actualización</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDate(usuario?.fecha_actualizacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Último acceso -->
                  <div class="sm:col-span-2">
                    <dt class="text-xs font-medium text-gray-500">Último Acceso</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      <div class="flex items-center justify-between">
                        <span>{{ formatDate(usuario?.ultimo_acceso) || 'Nunca' }}</span>
                        <span v-if="usuario?.ultimo_acceso" 
                              class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                              :class="getAccessStatusClass(usuario?.ultimo_acceso)">
                          {{ getAccessStatus(usuario?.ultimo_acceso) }}
                        </span>
                      </div>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Resumen estadístico -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Actividad del Usuario</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-3 gap-4 text-center">
                  <!-- Operaciones -->
                  <div>
                    <div class="text-2xl font-semibold text-blue-600">{{ estadisticas.operaciones }}</div>
                    <div class="text-xs text-gray-500">Operaciones</div>
                  </div>
                  
                  <!-- Recepciones -->
                  <div>
                    <div class="text-2xl font-semibold text-green-600">{{ estadisticas.recepciones }}</div>
                    <div class="text-xs text-gray-500">Recepciones</div>
                  </div>

                  <!-- Tarjas -->
                  <div>
                    <div class="text-2xl font-semibold text-purple-600">{{ estadisticas.tarjas }}</div>
                    <div class="text-xs text-gray-500">Tarjas</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Información del sistema -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información del Sistema</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- ID del usuario -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">ID del Usuario</dt>
                    <dd class="mt-1 text-sm font-mono text-gray-900">{{ usuario?.id }}</dd>
                  </div>

                  <!-- Sesiones activas -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Sesiones Activas</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                        {{ estadisticas.sesiones }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          <!-- Botones -->
          <div class="mt-6 flex justify-end space-x-3">
            <button
              @click="$emit('close')"
              type="button"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Cerrar
            </button>
            <button
              @click="verDetalleCompleto"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Ver Detalle Completo
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  usuario: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit'])

const router = useRouter()

// Estado local para estadísticas
const estadisticas = ref({
  operaciones: 0,
  recepciones: 0,
  tarjas: 0,
  sesiones: 0
})

// Lifecycle
onMounted(() => {
  cargarEstadisticas()
})

// Métodos
const cargarEstadisticas = () => {
  // Simular carga de estadísticas
  // En producción, esto vendría de una API
  estadisticas.value = {
    operaciones: Math.floor(Math.random() * 100),
    recepciones: Math.floor(Math.random() * 50),
    tarjas: Math.floor(Math.random() * 200),
    sesiones: Math.floor(Math.random() * 3)
  }
}

const verDetalleCompleto = () => {
  router.push(`/usuarios/${props.usuario.id}`)
  emit('close')
}

// Utilidades
const formatDate = (date) => {
  if (!date) return null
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

const getAccessStatus = (lastAccess) => {
  if (!lastAccess) return 'Nunca'
  
  const now = new Date()
  const accessDate = new Date(lastAccess)
  const diffHours = Math.floor((now - accessDate) / (1000 * 60 * 60))
  
  if (diffHours < 24) return 'Reciente'
  if (diffHours < 168) return 'Esta semana'
  if (diffHours < 720) return 'Este mes'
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