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
                <div class="h-10 w-10 bg-orange-500 rounded-full flex items-center justify-center">
                  <span class="text-white font-medium text-lg">
                    {{ temporada?.nombre?.charAt(0)?.toUpperCase() || '?' }}
                  </span>
                </div>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ temporada?.nombre || 'Temporada' }}
                </h3>
                <p class="text-sm text-gray-500">ID: {{ temporada?.id }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-3">
              <button
                @click="$emit('edit', temporada)"
                class="text-blue-600 hover:text-blue-700 transition-colors"
                title="Editar temporada"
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
                    <dt class="text-xs font-medium text-gray-500">Nombre de la Temporada</dt>
                    <dd class="mt-1 text-sm text-gray-900 font-medium">{{ temporada?.nombre || 'No especificado' }}</dd>
                  </div>

                  <!-- Estado -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Estado</dt>
                    <dd class="mt-1">
                      <span
                        class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                        :class="temporada?.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                      >
                        {{ temporada?.activo ? 'Activa' : 'Inactiva' }}
                      </span>
                    </dd>
                  </div>

                  <!-- Vigencia -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Vigencia</dt>
                    <dd class="mt-1">
                      <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
                            :class="getVigenciaClass(temporada)">
                        {{ getVigenciaText(temporada) }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Información de período -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Período de Vigencia</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <dl class="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                  <!-- Fecha de inicio -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Fecha de Inicio</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDate(temporada?.fecha_inicio) || 'No definida' }}
                    </dd>
                  </div>

                  <!-- Fecha de fin -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Fecha de Fin</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDate(temporada?.fecha_fin) || 'No definida' }}
                    </dd>
                  </div>

                  <!-- Duración -->
                  <div v-if="temporada?.fecha_inicio && temporada?.fecha_fin" class="sm:col-span-2">
                    <dt class="text-xs font-medium text-gray-500">Duración</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ getDuracion(temporada.fecha_inicio, temporada.fecha_fin) }}
                    </dd>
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
                      {{ formatDateTime(temporada?.fecha_creacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- Fecha de actualización -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">Última Actualización</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ formatDateTime(temporada?.fecha_actualizacion) || 'No disponible' }}
                    </dd>
                  </div>

                  <!-- ID -->
                  <div>
                    <dt class="text-xs font-medium text-gray-500">ID del Sistema</dt>
                    <dd class="mt-1 text-sm font-mono text-gray-900">{{ temporada?.id }}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <!-- Resumen estadístico -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Uso en Trazabilidad</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="grid grid-cols-1 gap-4 text-center">
                  <!-- Movimientos -->
                  <div>
                    <div class="text-2xl font-semibold text-orange-600">{{ estadisticas.movimientos }}</div>
                    <div class="text-xs text-gray-500">Movimientos de Trazabilidad</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Estado de la temporada -->
            <div>
              <h4 class="text-sm font-medium text-gray-900 mb-3">Estado Actual</h4>
              <div class="bg-gray-50 rounded-lg p-4">
                <div class="space-y-2">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Estado de actividad:</span>
                    <span :class="temporada?.activo ? 'text-green-600 font-medium' : 'text-red-600 font-medium'">
                      {{ temporada?.activo ? 'Temporada Activa' : 'Temporada Inactiva' }}
                    </span>
                  </div>
                  <div v-if="getStatusMessage(temporada)" class="flex items-center justify-between text-sm">
                    <span class="text-gray-500">Período:</span>
                    <span class="text-gray-900">{{ getStatusMessage(temporada) }}</span>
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
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
            >
              Cerrar
            </button>
            <button
              @click="verDetalleCompleto"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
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
  temporada: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close', 'edit'])

const router = useRouter()

// Estado local para estadísticas
const estadisticas = ref({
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
    movimientos: Math.floor(Math.random() * 500)
  }
}

const verDetalleCompleto = () => {
  router.push(`/temporadas/${props.temporada.id}`)
  emit('close')
}

// Utilidades
const formatDate = (date) => {
  if (!date) return null
  return new Date(date).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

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

const getDuracion = (fechaInicio, fechaFin) => {
  if (!fechaInicio || !fechaFin) return 'No calculable'
  
  const inicio = new Date(fechaInicio)
  const fin = new Date(fechaFin)
  const diffTime = Math.abs(fin - inicio)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return '1 día'
  if (diffDays < 30) return `${diffDays} días`
  if (diffDays < 365) {
    const meses = Math.floor(diffDays / 30)
    const diasRestantes = diffDays % 30
    if (diasRestantes === 0) return `${meses} ${meses === 1 ? 'mes' : 'meses'}`
    return `${meses} ${meses === 1 ? 'mes' : 'meses'} y ${diasRestantes} días`
  }
  
  const años = Math.floor(diffDays / 365)
  const diasRestantes = diffDays % 365
  if (diasRestantes === 0) return `${años} ${años === 1 ? 'año' : 'años'}`
  return `${años} ${años === 1 ? 'año' : 'años'} y ${diasRestantes} días`
}

const getVigenciaText = (temporada) => {
  const now = new Date()
  const inicio = temporada?.fecha_inicio ? new Date(temporada.fecha_inicio) : null
  const fin = temporada?.fecha_fin ? new Date(temporada.fecha_fin) : null

  if (!inicio && !fin) {
    return 'Sin fechas definidas'
  }

  if (inicio && inicio > now) {
    return 'Futura'
  }

  if (fin && fin < now) {
    return 'Vencida'
  }

  if ((!inicio || inicio <= now) && (!fin || fin >= now)) {
    return 'Vigente'
  }

  return 'Indefinida'
}

const getVigenciaClass = (temporada) => {
  const vigencia = getVigenciaText(temporada)
  
  const classes = {
    'Vigente': 'bg-green-100 text-green-800',
    'Vencida': 'bg-red-100 text-red-800',
    'Futura': 'bg-blue-100 text-blue-800',
    'Sin fechas definidas': 'bg-gray-100 text-gray-800',
    'Indefinida': 'bg-yellow-100 text-yellow-800'
  }
  
  return classes[vigencia] || 'bg-gray-100 text-gray-800'
}

const getStatusMessage = (temporada) => {
  const now = new Date()
  const inicio = temporada?.fecha_inicio ? new Date(temporada.fecha_inicio) : null
  const fin = temporada?.fecha_fin ? new Date(temporada.fecha_fin) : null

  if (!inicio && !fin) {
    return 'Sin restricciones de período'
  }

  if (inicio && !fin) {
    if (inicio > now) {
      const diffTime = inicio - now
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return `Comenzará en ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    }
    return 'Válida desde su fecha de inicio'
  }

  if (!inicio && fin) {
    if (fin < now) {
      const diffTime = now - fin
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return `Venció hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    }
    return 'Válida hasta su fecha de fin'
  }

  if (inicio && fin) {
    if (inicio > now) {
      const diffTime = inicio - now
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return `Comenzará en ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    }
    
    if (fin < now) {
      const diffTime = now - fin
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return `Venció hace ${diffDays} ${diffDays === 1 ? 'día' : 'días'}`
    }
    
    const diffTime = fin - now
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return `Vigente por ${diffDays} ${diffDays === 1 ? 'día' : 'días'} más`
  }

  return null
}
</script>