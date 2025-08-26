<template>
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Background overlay -->
      <div 
        class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
        aria-hidden="true"
        @click="$emit('close')"
      ></div>

      <!-- This element is to trick the browser into centering the modal contents. -->
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

      <!-- Modal panel -->
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <!-- Header -->
          <div class="flex items-start justify-between mb-6">
            <div class="flex items-center">
              <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-orange-100 sm:mx-0 sm:h-10 sm:w-10">
                <svg class="h-6 w-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div class="ml-4">
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  Detalles de la Temporada
                </h3>
                <p class="text-sm text-gray-500">
                  Información completa de la temporada
                </p>
              </div>
            </div>
            <button
              type="button"
              @click="$emit('close')"
              class="bg-white rounded-md text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <span class="sr-only">Cerrar</span>
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Contenido -->
          <div v-if="temporada" class="space-y-6">
            <!-- Información Básica -->
            <div class="bg-gray-50 rounded-lg p-4">
              <h4 class="text-sm font-medium text-gray-900 mb-3">Información Básica</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    ID
                  </label>
                  <p class="mt-1 text-sm text-gray-900 font-mono">
                    #{{ temporada.id }}
                  </p>
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Nombre de la Temporada
                  </label>
                  <p class="mt-1 text-base text-gray-900 font-medium">
                    {{ temporada.nombre }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Período de Vigencia -->
            <div class="bg-orange-50 rounded-lg p-4">
              <h4 class="text-sm font-medium text-orange-900 mb-3">Período de Vigencia</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-orange-700 uppercase tracking-wide">
                    Fecha de Inicio
                  </label>
                  <p class="mt-1 text-sm text-orange-900">
                    {{ formatDate(temporada.fecha_inicio) || 'Sin definir' }}
                  </p>
                </div>
                <div>
                  <label class="block text-xs font-medium text-orange-700 uppercase tracking-wide">
                    Fecha de Fin
                  </label>
                  <p class="mt-1 text-sm text-orange-900">
                    {{ formatDate(temporada.fecha_fin) || 'Sin definir' }}
                  </p>
                </div>
              </div>
              
              <!-- Duración calculada -->
              <div v-if="temporada.fecha_inicio && temporada.fecha_fin" class="mt-4 pt-4 border-t border-orange-200">
                <div class="flex items-center">
                  <svg class="h-5 w-5 text-orange-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span class="text-sm text-orange-800">
                    Duración: {{ calcularDuracion() }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Estado y Fechas del Sistema -->
            <div class="bg-gray-50 rounded-lg p-4">
              <h4 class="text-sm font-medium text-gray-900 mb-3">Estado y Fechas del Sistema</h4>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Estado
                  </label>
                  <div class="mt-1">
                    <span
                      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                      :class="temporada.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                    >
                      <svg v-if="temporada.activo" class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                      </svg>
                      <svg v-else class="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clip-rule="evenodd" />
                      </svg>
                      {{ temporada.activo ? 'Activa' : 'Inactiva' }}
                    </span>
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Fecha de Creación
                  </label>
                  <p class="mt-1 text-sm text-gray-900">
                    {{ formatDate(temporada.fecha_creacion) }}
                  </p>
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Última Actualización
                  </label>
                  <p class="mt-1 text-sm text-gray-900">
                    {{ formatDate(temporada.fecha_actualizacion) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Información Adicional -->
            <div class="bg-blue-50 rounded-lg p-4">
              <h4 class="text-sm font-medium text-blue-900 mb-3">Información Adicional</h4>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="flex items-center">
                  <svg class="h-5 w-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span class="text-sm text-blue-800">
                    Temporada registrada en el sistema WMS
                  </span>
                </div>
                <div class="flex items-center">
                  <svg class="h-5 w-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  <span class="text-sm text-blue-800">
                    Disponible para operaciones de trazabilidad
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Loading state -->
          <div v-else class="flex justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
          </div>
        </div>

        <!-- Footer -->
        <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button
            type="button"
            @click="$emit('edit', temporada)"
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm"
          >
            <svg class="h-4 w-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Editar Temporada
          </button>
          <button
            type="button"
            @click="$emit('close')"
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Props
const props = defineProps({
  temporada: {
    type: Object,
    required: true
  }
})

// Emits
const emit = defineEmits(['close', 'edit'])

// Métodos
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

const calcularDuracion = () => {
  if (!props.temporada.fecha_inicio || !props.temporada.fecha_fin) return ''
  
  try {
    const inicio = new Date(props.temporada.fecha_inicio)
    const fin = new Date(props.temporada.fecha_fin)
    const diffTime = Math.abs(fin - inicio)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 30) {
      return `${diffDays} días`
    } else if (diffDays < 365) {
      const meses = Math.floor(diffDays / 30)
      const diasRestantes = diffDays % 30
      return meses === 1 ? '1 mes' : `${meses} meses${diasRestantes > 0 ? ` y ${diasRestantes} días` : ''}`
    } else {
      const años = Math.floor(diffDays / 365)
      const diasRestantes = diffDays % 365
      const mesesRestantes = Math.floor(diasRestantes / 30)
      let duracion = años === 1 ? '1 año' : `${años} años`
      if (mesesRestantes > 0) {
        duracion += mesesRestantes === 1 ? ' y 1 mes' : ` y ${mesesRestantes} meses`
      }
      return duracion
    }
  } catch (error) {
    return 'No calculable'
  }
}
</script>