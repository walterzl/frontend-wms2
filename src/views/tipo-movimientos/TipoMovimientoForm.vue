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
              {{ isEditing ? 'Editar Tipo de Movimiento' : 'Crear Nuevo Tipo de Movimiento' }}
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
              <!-- Nombre del Tipo de Movimiento -->
              <div>
                <label for="nombre" class="block text-sm font-medium text-gray-700">
                  Nombre del Tipo de Movimiento <span class="text-red-500">*</span>
                </label>
                <div class="relative mt-1">
                  <input
                    id="nombre"
                    v-model="formData.nombre"
                    type="text"
                    required
                    placeholder="Ej: Entrada, Salida, Transferencia"
                    class="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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

              <!-- Descripción -->
              <div>
                <label for="descripcion" class="block text-sm font-medium text-gray-700">
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  v-model="formData.descripcion"
                  rows="3"
                  placeholder="Descripción opcional del tipo de movimiento..."
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.descripcion
                  }"
                />
                <p v-if="errors.descripcion" class="mt-1 text-sm text-red-600">
                  {{ errors.descripcion }}
                </p>
                <p class="mt-1 text-sm text-gray-500">
                  Máximo 500 caracteres ({{ formData.descripcion?.length || 0 }}/500)
                </p>
              </div>

              <!-- Estado Activo -->
              <div class="flex items-center">
                <input
                  id="activo"
                  v-model="formData.activo"
                  type="checkbox"
                  class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label for="activo" class="ml-2 block text-sm text-gray-700">
                  Tipo de movimiento activo
                </label>
              </div>

              <!-- Información adicional -->
              <div class="bg-gray-50 p-4 rounded-lg">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Información</h4>
                <div class="space-y-2 text-xs text-gray-500">
                  <p>
                    • Los tipos de movimientos definen las categorías de operaciones en el sistema de trazabilidad.
                  </p>
                  <p>
                    • Solo tipos de movimientos activos aparecerán disponibles para seleccionar en las operaciones.
                  </p>
                  <p>
                    • Asegúrate de que el nombre sea descriptivo y único en el sistema.
                  </p>
                </div>
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                :disabled="submitting"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="submitting || !isFormValid"
              >
                <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ submitting ? 'Guardando...' : (isEditing ? 'Actualizar Tipo de Movimiento' : 'Crear Tipo de Movimiento') }}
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
import { useTipoMovimientos } from '@/composables/useTipoMovimientos'

const props = defineProps({
  tipoMovimiento: {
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
const { crear, actualizar, validarNombreUnico } = useTipoMovimientos()

// Estado del formulario
const formData = reactive({
  nombre: '',
  descripcion: '',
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
const isFormValid = computed(() => {
  const hasRequiredFields = formData.nombre?.trim()
  const hasNoErrors = Object.keys(errors).length === 0
  const hasNoValidationErrors = !nombreError.value
  const isValidated = nombreValidated.value
  
  return hasRequiredFields && hasNoErrors && hasNoValidationErrors && isValidated
})

// Watchers
watch(() => props.tipoMovimiento, (newTipoMovimiento) => {
  if (newTipoMovimiento) {
    Object.assign(formData, {
      nombre: newTipoMovimiento.nombre || '',
      descripcion: newTipoMovimiento.descripcion || '',
      activo: newTipoMovimiento.activo !== undefined ? newTipoMovimiento.activo : true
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

  if (nombre.length < 2) {
    nombreError.value = 'El nombre debe tener al menos 2 caracteres'
    nombreValidated.value = false
    return
  }

  // Si estamos editando y el nombre no ha cambiado, no validar
  if (props.isEditing && props.tipoMovimiento?.nombre === nombre) {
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
    errors.nombre = 'El nombre del tipo de movimiento es requerido'
  }

  if (formData.descripcion && formData.descripcion.length > 500) {
    errors.descripcion = 'La descripción no puede exceder 500 caracteres'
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
    
    const tipoMovimientoData = {
      nombre: formData.nombre.trim(),
      descripcion: formData.descripcion?.trim() || null,
      activo: formData.activo
    }

    let savedTipoMovimiento
    if (props.isEditing) {
      savedTipoMovimiento = await actualizar(props.tipoMovimiento.id, tipoMovimientoData)
    } else {
      savedTipoMovimiento = await crear(tipoMovimientoData)
    }

    emit('saved', savedTipoMovimiento)
  } catch (error) {
    console.error('Error guardando tipo de movimiento:', error)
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