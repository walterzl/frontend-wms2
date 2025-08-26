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
                <div class="h-10 w-10 bg-indigo-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium text-lg">
                    {{ tipoMovimiento?.nombre?.charAt(0)?.toUpperCase() || '?' }}
                  </span>
                </div>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ tipoMovimiento?.nombre || 'Tipo de Movimiento' }}
                </h3>
                <p class="text-sm text-gray-500">ID: {{ tipoMovimiento?.id }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                @click="$emit('edit', tipoMovimiento)"
                class="text-blue-600 hover:text-blue-700 transition-colors"
                title="Editar tipo de movimiento"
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
                    <dt class="text-xs font-medium text-gray-500">Nombre del Tipo de Movimiento</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ tipoMovimiento?.nombre || 'No especificado' }}</dd>
                  </div>

                  <!-- Descripción -->
                  <div class="sm:col-span-2">
                    <dt class="text-xs font-medium text-gray-500">Descripción</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ tipoMovimiento?.descripcion || 'Sin descripción' }}
                    </dd>
                  </div>

                  <!-- Estado -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Estado</dt>
                    <dd class="mt-1">
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="tipoMovimiento?.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ tipoMovimiento?.activo ? 'Activo' : 'Inactivo' }}
                      </span>
                    </dd>
                  </div>

                  <!-- ID -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">ID del Sistema</dt>
                    <dd class="mt-1 text-sm font-mono text-gray-900">{{ tipoMovimiento?.id }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Información de fechas de sistema -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información del Sistema</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Fecha de creación -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Fecha de Creación</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDateTime(tipoMovimiento?.fecha_creacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Fecha de actualización -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Última Actualización</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDateTime(tipoMovimiento?.fecha_actualizacion) || 'No disponible' }}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Resumen estadístico -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Uso en Trazabilidad</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-1 gap-4 text-center">
                  <!-- Movimientos registrados -->
                  <div>
                    <div class="text-2xl font-semibold text-indigo-600">{{ estadisticas.movimientos }}</div>
                    <div class="text-xs text-gray-500">Movimientos de Trazabilidad</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Estado del tipo de movimiento -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Estado Actual</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="space-y-2">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Estado de actividad:</span>
                    <span :class="tipoMovimiento?.activo ? 'text-green-600 font-medium' : 'text-red-600 font-medium'">
                      {{ tipoMovimiento?.activo ? 'Tipo de Movimiento Activo' : 'Tipo de Movimiento Inactivo' }}
                    </span>
                  </div>
                  
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Disponible para operaciones:</span>
                    <span :class="tipoMovimiento?.activo ? 'text-green-600' : 'text-red-600'">
                      {{ tipoMovimiento?.activo ? 'Sí' : 'No' }}
                    </span>
                  </div>

                  <div v-if="estadisticas.ultimoUso" class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Último uso:</span>
                    <span class="text-gray-900">{{ formatDateTime(estadisticas.ultimoUso) }}</span>
                  </div>
                  
                  <div v-if="!estadisticas.ultimoUso" class="text-sm text-center py-2 text-gray-500">
                    Sin registros de uso
                  </div>
                </div>
              </div>
            </div>

            <!-- Información operacional -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información Operacional</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Frecuencia de uso -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Frecuencia de Uso</dt>
                    <dd class="mt-1">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            :class="getFrecuenciaClass(estadisticas.movimientos)">
                        {{ getFrecuenciaText(estadisticas.movimientos) }}
                      </span>
                    </dd>
                  </div>

                  <!-- Prioridad -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Prioridad Operacional</dt>
                    <dd class="mt-1">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            :class="getPrioridadClass(estadisticas.movimientos)">
                        {{ getPrioridadText(estadisticas.movimientos) }}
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
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Cerrar
            </button>
            <button
              @click="verDetalleCompleto"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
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
  tipoMovimiento: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit'])

const router = useRouter()

// Estado local para estadísticas
const estadisticas = ref({
  movimientos: 0,
  ultimoUso: null
})

// Lifecycle
onMounted(() => {
  cargarEstadisticas()
})

// Métodos
const cargarEstadisticas = () => {
  // Simular carga de estadísticas
  // En producción, esto vendría de una API
  const movimientosCount = Math.floor(Math.random() * 1000)
  estadisticas.value = {
    movimientos: movimientosCount,
    ultimoUso: movimientosCount > 0 ? new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) : null
  }
}

const verDetalleCompleto = () => {
  router.push(`/tipo-movimientos/${props.tipoMovimiento.id}`)
  emit('close')
}

// Utilidades
const formatDateTime = (date) => {
  if (!date) return null
  return new Date(date).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getFrecuenciaText = (movimientos) => {
  if (movimientos === 0) return 'Sin uso'
  if (movimientos < 10) return 'Uso bajo'
  if (movimientos < 50) return 'Uso moderado'
  if (movimientos < 200) return 'Uso frecuente'
  return 'Uso muy frecuente'
}

const getFrecuenciaClass = (movimientos) => {
  if (movimientos === 0) return 'bg-gray-100 text-gray-800'
  if (movimientos < 10) return 'bg-red-100 text-red-800'
  if (movimientos < 50) return 'bg-yellow-100 text-yellow-800'
  if (movimientos < 200) return 'bg-blue-100 text-blue-800'
  return 'bg-green-100 text-green-800'
}

const getPrioridadText = (movimientos) => {
  if (movimientos === 0) return 'Baja'
  if (movimientos < 10) return 'Baja'
  if (movimientos < 50) return 'Media'
  if (movimientos < 200) return 'Alta'
  return 'Crítica'
}

const getPrioridadClass = (movimientos) => {
  if (movimientos === 0) return 'bg-gray-100 text-gray-800'
  if (movimientos < 10) return 'bg-blue-100 text-blue-800'
  if (movimientos < 50) return 'bg-yellow-100 text-yellow-800'
  if (movimientos < 200) return 'bg-orange-100 text-orange-800'
  return 'bg-red-100 text-red-800'
}
</script>