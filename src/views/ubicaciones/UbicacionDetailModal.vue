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
                <div class="h-10 w-10 bg-purple-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium text-lg">
                    {{ ubicacion?.nombre?.charAt(0)?.toUpperCase() || 'U' }}
                  </span>
                </div>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ ubicacion?.nombre || 'Ubicación' }}
                </h3>
                <p class="text-sm text-gray-500">ID: {{ ubicacion?.id }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                @click="$emit('edit', ubicacion)"
                class="text-blue-600 hover:text-blue-700 transition-colors"
                title="Editar ubicación"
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
                  <!-- ID -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">ID de Ubicación</dt>
                    <dd class="mt-1 text-sm font-mono text-gray-900 font-medium">{{ ubicacion?.id }}</dd>
                  </div>

                  <!-- Estado -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Estado</dt>
                    <dd class="mt-1">
                      <span
                        class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="ubicacion?.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ ubicacion?.activo ? 'Activa' : 'Inactiva' }}
                      </span>
                    </dd>
                  </div>

                  <!-- Nombre -->
                  <div class="sm:col-span-2">
                    <dt class="text-xs font-medium text-gray-500">Nombre de la Ubicación</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ ubicacion?.nombre || 'No especificado' }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Información de ubicación física -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Ubicación Física</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Planta -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Planta</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ ubicacion?.planta || 'No especificada' }}</dd>
                  </div>

                  <!-- Bodega/Depósito -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Bodega/Depósito</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ ubicacion?.bodega_deposito || 'No especificado' }}</dd>
                  </div>
                </dl>
                
                <!-- Dirección completa simplificada -->
                <div class="mt-4 pt-3 border-t border-gray-200">
                  <dt class="text-xs font-medium text-gray-500 mb-1">Dirección Completa</dt>
                  <dd class="text-sm text-gray-900 font-medium">
                    {{ getDireccionCompleta(ubicacion) }}
                  </dd>
                </div>
              </div>
            </div>

            <!-- Resumen estadístico simulado -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Estadísticas de Uso</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-2 gap-4 text-center">
                  <!-- Ocupación simulada -->
                  <div>
                    <div class="text-2xl font-semibold text-purple-600">{{ estadisticas.ocupacion }}%</div>
                    <div class="text-xs text-gray-500">Ocupación Estimada</div>
                  </div>
                  
                  <!-- Movimientos simulados -->
                  <div>
                    <div class="text-2xl font-semibold text-indigo-600">{{ estadisticas.movimientos }}</div>
                    <div class="text-xs text-gray-500">Movimientos (Est.)</div>
                  </div>
                </div>
                
                <!-- Barra de ocupación -->
                <div class="mt-4">
                  <div class="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Ocupación</span>
                    <span>{{ estadisticas.ocupacion }}%</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      class="h-2 rounded-full transition-all duration-300"
                      :class="getOcupacionColor(estadisticas.ocupacion)"
                      :style="{ width: `${estadisticas.ocupacion}%` }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Información del sistema -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información del Sistema</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Fecha de creación -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Fecha de Creación</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDateTime(ubicacion?.fecha_creacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Última actualización -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Última Actualización</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDateTime(ubicacion?.fecha_actualizacion) || 'No disponible' }}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Estado operacional -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Estado Operacional</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="space-y-2">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Disponible para almacenamiento:</span>
                    <span :class="ubicacion?.activo ? 'text-green-600 font-medium' : 'text-red-600 font-medium'">
                      {{ ubicacion?.activo ? 'Sí' : 'No' }}
                    </span>
                  </div>
                  
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Estado de la ubicación:</span>
                    <span class="text-gray-900 font-medium">
                      {{ ubicacion?.activo ? 'Operativa' : 'Fuera de servicio' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Botones -->
          <div class="mt-6 flex justify-end space-x-3">
            <button
              @click="$emit('close')"
              type="button"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { formatDateTime } from '@/utils/helpers'

const props = defineProps({
  ubicacion: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit'])

// Estado local para estadísticas simuladas
const estadisticas = ref({
  ocupacion: 0,
  movimientos: 0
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
    ocupacion: Math.floor(Math.random() * 100),
    movimientos: Math.floor(Math.random() * 200)
  }
}

// Utilidades
const getDireccionCompleta = (ubicacion) => {
  if (!ubicacion) return 'No definida'
  
  const partes = [
    ubicacion.planta,
    ubicacion.bodega_deposito
  ].filter(Boolean)
  
  return partes.length > 0 ? partes.join(' → ') : 'No definida'
}

const getOcupacionColor = (ocupacion) => {
  if (ocupacion < 30) return 'bg-green-500'
  if (ocupacion < 70) return 'bg-yellow-500'
  if (ocupacion < 90) return 'bg-orange-500'
  return 'bg-red-500'
}
</script>