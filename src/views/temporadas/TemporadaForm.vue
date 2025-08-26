<template>
  <!-- Overlay del modal -->
  <div class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Overlay de fondo -->
      <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="$emit('close')"></div>

      <!-- Centrar el modal -->
      <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

      <!-- Contenido del modal -->
      <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
        <div>
          <!-- Header -->
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-medium text-gray-900" id="modal-title">
              {{ isEditing ? 'Editar Temporada' : 'Crear Nueva Temporada' }}
            </h3>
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

          <!-- Formulario -->
          <form @submit.prevent="handleSubmit">
            <div class="space-y-4">
              <!-- Nombre de la Temporada -->
              <div>
                <label for="nombre" class="block text-sm font-medium text-gray-700">
                  Nombre de la Temporada <span class="text-red-500">*</span>
                </label>
                <div class="relative mt-1">
                  <input
                    id="nombre"
                    v-model="formData.nombre"
                    type="text"
                    required
                    placeholder="Ej: Temporada 2024, Verano 2024"
                    class="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                    :class="{
                      'border-red-500': errors.nombre || nombreError,
                      'border-green-500': formData.nombre && !errors.nombre && !nombreError && nombreValidated
                    }"
                    @input="validateNombre"
                    @blur="validateNombre"
                  />
                  
                  <!-- Icono de estado -->
                  <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <svg
                      v-if="nombreValidating"
                      class="h-5 w-5 text-gray-400 animate-spin"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <svg
                      v-else-if="formData.nombre && !errors.nombre && !nombreError && nombreValidated"
                      class="h-5 w-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <svg
                      v-else-if="errors.nombre || nombreError"
                      class="h-5 w-5 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>
                <p v-if="errors.nombre || nombreError" class="mt-1 text-sm text-red-600">
                  {{ errors.nombre || nombreError }}
                </p>
                <p v-else-if="formData.nombre && nombreValidated" class="mt-1 text-sm text-green-600">
                  Nombre disponible
                </p>
              </div>

              <!-- Fecha de Inicio -->
              <div>
                <label for="fecha_inicio" class="block text-sm font-medium text-gray-700">
                  Fecha de Inicio
                </label>
                <input
                  id="fecha_inicio"
                  v-model="formData.fecha_inicio"
                  type="date"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.fecha_inicio
                  }"
                />
                <p v-if="errors.fecha_inicio" class="mt-1 text-sm text-red-600">
                  {{ errors.fecha_inicio }}
                </p>
              </div>

              <!-- Fecha de Fin -->
              <div>
                <label for="fecha_fin" class="block text-sm font-medium text-gray-700">
                  Fecha de Fin
                </label>
                <input
                  id="fecha_fin"
                  v-model="formData.fecha_fin"
                  type="date"
                  :min="formData.fecha_inicio || undefined"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-orange-500 focus:border-orange-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.fecha_fin
                  }"
                />
                <p v-if="errors.fecha_fin" class="mt-1 text-sm text-red-600">
                  {{ errors.fecha_fin }}
                </p>
              </div>

              <!-- Estado Activo -->
              <div class="flex items-center">
                <input
                  id="activo"
                  v-model="formData.activo"
                  type="checkbox"
                  class="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                />
                <label for="activo" class="ml-2 block text-sm text-gray-700">
                  Temporada activa
                </label>
              </div>

              <!-- Información adicional -->
              <div class="bg-gray-50 p-4 rounded-lg">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Información</h4>
                <div class="space-y-2 text-xs text-gray-500">
                  <p>
                    • Las fechas son opcionales. Si no se especifican, la temporada no tendrá restricciones de período.
                  </p>
                  <p>
                    • Si especificas fecha de inicio pero no de fin, la temporada será válida desde la fecha de inicio en adelante.
                  </p>
                  <p>
                    • La temporada será utilizada para clasificar la trazabilidad de materiales.
                  </p>
                </div>
              </div>

              <!-- Validación de fechas -->
              <div v-if="dateValidationError" class="bg-yellow-50 p-3 rounded-lg">
                <div class="flex">
                  <svg class="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                  </svg>
                  <div class="ml-3">
                    <p class="text-sm text-yellow-800">{{ dateValidationError }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                :disabled="submitting"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="submitting || !isFormValid"
              >
                <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ submitting ? 'Guardando...' : (isEditing ? 'Actualizar Temporada' : 'Crear Temporada') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useTemporadas } from '@/composables/useTemporadas'

const props = defineProps({
  temporada: {
    type: Object,
    default: null
  },
  isEditing: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'saved'])

// Composable
const { crear, actualizar, validarNombreUnico } = useTemporadas()

// Estado del formulario
const formData = reactive({
  nombre: '',
  fecha_inicio: '',
  fecha_fin: '',
  activo: true
})

const errors = reactive({})
const submitting = ref(false)

// Estados de validación
const nombreError = ref('')
const nombreValidating = ref(false)
const nombreValidated = ref(false)
const nombreTimeout = ref(null)

// Computed
const dateValidationError = computed(() => {
  if (formData.fecha_inicio && formData.fecha_fin) {
    const inicio = new Date(formData.fecha_inicio)
    const fin = new Date(formData.fecha_fin)
    
    if (inicio > fin) {
      return 'La fecha de fin no puede ser anterior a la fecha de inicio'
    }
  }
  return null
})

const isFormValid = computed(() => {
  const hasRequiredFields = formData.nombre?.trim()
  const hasNoErrors = Object.keys(errors).length === 0
  const hasNoValidationErrors = !nombreError.value && !dateValidationError.value
  const isValidated = nombreValidated.value
  
  return hasRequiredFields && hasNoErrors && hasNoValidationErrors && isValidated
})

// Watchers
watch(() => props.temporada, (newTemporada) => {
  if (newTemporada) {
    Object.assign(formData, {
      nombre: newTemporada.nombre || '',
      fecha_inicio: newTemporada.fecha_inicio ? new Date(newTemporada.fecha_inicio).toISOString().split('T')[0] : '',
      fecha_fin: newTemporada.fecha_fin ? new Date(newTemporada.fecha_fin).toISOString().split('T')[0] : '',
      activo: newTemporada.activo !== undefined ? newTemporada.activo : true
    })
    
    // Para edición, marcar como validado si no cambió
    if (props.isEditing) {
      nombreValidated.value = true
    }
  }
}, { immediate: true })

// Métodos de validación
const validateNombre = async () => {
  const nombre = formData.nombre?.trim()
  
  if (!nombre) {
    nombreError.value = ''
    nombreValidated.value = false
    return
  }

  if (nombre.length < 3) {
    nombreError.value = 'El nombre debe tener al menos 3 caracteres'
    nombreValidated.value = false
    return
  }

  // Si estamos editando y el nombre no ha cambiado, no validar
  if (props.isEditing && props.temporada?.nombre === nombre) {
    nombreError.value = ''
    nombreValidated.value = true
    return
  }

  // Debounce la validación
  if (nombreTimeout.value) {
    clearTimeout(nombreTimeout.value)
  }

  nombreTimeout.value = setTimeout(async () => {
    try {
      nombreValidating.value = true
      nombreError.value = ''

      const isAvailable = await validarNombreUnico(nombre)
      
      if (!isAvailable) {
        nombreError.value = 'Este nombre ya está en uso'
        nombreValidated.value = false
      } else {
        nombreError.value = ''
        nombreValidated.value = true
      }
    } catch (error) {
      console.warn('Error validando nombre:', error)
      nombreError.value = ''
      nombreValidated.value = true
    } finally {
      nombreValidating.value = false
    }
  }, 500)
}

// Validar campos
const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])

  if (!formData.nombre?.trim()) {
    errors.nombre = 'El nombre de la temporada es requerido'
  }

  if (formData.fecha_inicio && formData.fecha_fin) {
    const inicio = new Date(formData.fecha_inicio)
    const fin = new Date(formData.fecha_fin)
    
    if (inicio > fin) {
      errors.fecha_fin = 'La fecha de fin no puede ser anterior a la fecha de inicio'
    }
  }

  return Object.keys(errors).length === 0
}

// Enviar formulario
const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  if (!isFormValid.value) {
    return
  }

  try {
    submitting.value = true
    
    const temporadaData = {
      nombre: formData.nombre.trim(),
      fecha_inicio: formData.fecha_inicio || null,
      fecha_fin: formData.fecha_fin || null,
      activo: formData.activo
    }

    let savedTemporada
    if (props.isEditing) {
      savedTemporada = await actualizar(props.temporada.id, temporadaData)
    } else {
      savedTemporada = await crear(temporadaData)
    }

    emit('saved', savedTemporada)
  } catch (error) {
    console.error('Error guardando temporada:', error)
    // El error ya debe estar manejado en el composable
  } finally {
    submitting.value = false
  }
}

// Lifecycle
onMounted(() => {
  // Si no estamos editando, marcar validaciones como pendientes
  if (!props.isEditing) {
    nombreValidated.value = false
  }
})
</script>