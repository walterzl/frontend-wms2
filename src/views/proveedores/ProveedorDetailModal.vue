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
                <div class="h-10 w-10 bg-green-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium text-lg">
                    {{ proveedor?.nombre?.charAt(0)?.toUpperCase() || '?' }}
                  </span>
                </div>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ proveedor?.nombre || 'Proveedor' }}
                </h3>
                <p class="text-sm text-gray-500">ID: {{ proveedor?.id }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                @click="$emit('edit', proveedor)"
                class="text-blue-600 hover:text-blue-700 transition-colors"
                title="Editar proveedor"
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
                  <!-- Nombre -->
                  <div class="sm:col-span-2">
                    <dt class="text-xs font-medium text-gray-500">Nombre del Proveedor</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ proveedor?.nombre || 'No especificado' }}</dd>
                  </div>

                  <!-- Estado -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Estado</dt>
                    <dd class="mt-1">
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="proveedor?.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ proveedor?.activo ? 'Activo' : 'Inactivo' }}
                      </span>
                    </dd>
                  </div>

                  <!-- ID -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">ID del Sistema</dt>
                    <dd class="mt-1 text-sm font-mono text-gray-900">{{ proveedor?.id }}</dd>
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
                      {{ formatDate(proveedor?.fecha_creacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Fecha de actualización -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Última Actualización</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDate(proveedor?.fecha_actualizacion) || 'No disponible' }}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Resumen estadístico -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Actividad del Proveedor</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-2 gap-4 text-center">
                  <!-- Recepciones -->
                  <div>
                    <div class="text-2xl font-semibold text-green-600">{{ estadisticas.recepciones }}</div>
                    <div class="text-xs text-gray-500">Recepciones de Lotes</div>
                  </div>
                  
                  <!-- Tarjas -->
                  <div>
                    <div class="text-2xl font-semibold text-purple-600">{{ estadisticas.tarjas }}</div>
                    <div class="text-xs text-gray-500">Tarjas Generadas</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Actividad reciente -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Actividad Reciente</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="space-y-2">
                  <div v-if="estadisticas.ultimaRecepcion" class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Última recepción:</span>
                    <span class="text-gray-900">{{ formatDate(estadisticas.ultimaRecepcion) }}</span>
                  </div>
                  <div v-if="estadisticas.ultimaTarja" class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Última tarja:</span>
                    <span class="text-gray-900">{{ formatDate(estadisticas.ultimaTarja) }}</span>
                  </div>
                  <div v-if="!estadisticas.ultimaRecepcion && !estadisticas.ultimaTarja" class="text-sm text-gray-500 text-center py-2">
                    Sin actividad registrada
                  </div>
                </div>
              </div>
            </div>

            <!-- Información operacional -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información Operacional</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Materiales suministrados -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Materiales Diferentes Suministrados</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ estadisticas.materialesUnicos || 0 }}</dd>
                  </div>

                  <!-- Total cantidad procesada -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Cantidad Total Procesada</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ formatCantidad(estadisticas.cantidadTotal) || '0' }}</dd>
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
  proveedor: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit'])

const router = useRouter()

// Estado local para estadísticas
const estadisticas = ref({
  recepciones: 0,
  tarjas: 0,
  materialesUnicos: 0,
  cantidadTotal: 0,
  ultimaRecepcion: null,
  ultimaTarja: null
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
    recepciones: Math.floor(Math.random() * 50),
    tarjas: Math.floor(Math.random() * 100),
    materialesUnicos: Math.floor(Math.random() * 20),
    cantidadTotal: Math.floor(Math.random() * 10000),
    ultimaRecepcion: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) : null,
    ultimaTarja: Math.random() > 0.3 ? new Date(Date.now() - Math.random() * 15 * 24 * 60 * 60 * 1000) : null
  }
}

const verDetalleCompleto = () => {
  router.push(`/proveedores/${props.proveedor.id}`)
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

const formatCantidad = (cantidad) => {
  if (!cantidad) return '0'
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(cantidad)
}
</script>