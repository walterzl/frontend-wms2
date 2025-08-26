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
              {{ isEditing ? 'Editar Ubicación' : 'Crear Nueva Ubicación' }}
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
              <!-- Nombre -->
              <div>
                <label for="nombre" class="block text-sm font-medium text-gray-700">
                  Nombre de la Ubicación <span class="text-red-500">*</span>
                </label>
                <input
                  id="nombre"
                  v-model="formData.nombre"
                  type="text"
                  required
                  placeholder="Ej: AGROQUIMICOS"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.nombre
                  }"
                />
                <p v-if="errors.nombre" class="mt-1 text-sm text-red-600">
                  {{ errors.nombre }}
                </p>
              </div>

              <!-- Planta -->
              <div>
                <label for="planta" class="block text-sm font-medium text-gray-700">
                  Planta <span class="text-red-500">*</span>
                </label>
                <select
                  id="planta"
                  v-model="formData.planta"
                  required
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.planta
                  }"
                >
                  <option value="">Seleccionar planta</option>
                  <option v-for="planta in plantasDisponibles" :key="planta" :value="planta">
                    {{ planta }}
                  </option>
                </select>
                <p v-if="errors.planta" class="mt-1 text-sm text-red-600">
                  {{ errors.planta }}
                </p>
              </div>

              <!-- Bodega/Depósito -->
              <div>
                <label for="bodega_deposito" class="block text-sm font-medium text-gray-700">
                  Bodega/Depósito <span class="text-red-500">*</span>
                </label>
                <select
                  id="bodega_deposito"
                  v-model="formData.bodega_deposito"
                  required
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.bodega_deposito
                  }"
                >
                  <option value="">Seleccionar bodega/depósito</option>
                  <option v-for="bodega in bodegasDisponibles" :key="bodega" :value="bodega">
                    {{ bodega }}
                  </option>
                </select>
                <p v-if="errors.bodega_deposito" class="mt-1 text-sm text-red-600">
                  {{ errors.bodega_deposito }}
                </p>
              </div>

              <!-- Estado Activo -->
              <div class="flex items-center">
                <input
                  id="activo"
                  v-model="formData.activo"
                  type="checkbox"
                  class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <label for="activo" class="ml-2 block text-sm text-gray-700">
                  Ubicación activa
                </label>
              </div>

              <!-- Información adicional -->
              <div class="bg-gray-50 p-4 rounded-lg">
                <h4 class="text-sm font-medium text-gray-700 mb-2">Información</h4>
                <div class="space-y-2 text-xs text-gray-500">
                  <p>
                    • El nombre debe ser único y descriptivo de la ubicación.
                  </p>
                  <p>
                    • Solo ubicaciones activas aparecerán disponibles para almacenar materiales.
                  </p>
                  <p v-if="isEditing && ubicacion?.fecha_creacion">
                    • Creada: {{ formatDateTime(ubicacion.fecha_creacion) }}
                  </p>
                  <p v-if="isEditing && ubicacion?.fecha_actualizacion">
                    • Última actualización: {{ formatDateTime(ubicacion.fecha_actualizacion) }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
                :disabled="submitting"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="submitting || !isFormValid"
              >
                <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 818-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ submitting ? 'Guardando...' : (isEditing ? 'Actualizar Ubicación' : 'Crear Ubicación') }}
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
import { useUbicaciones } from '@/composables/useUbicaciones'
import { formatDateTime } from '@/utils/helpers'

const props = defineProps({
  ubicacion: {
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
const { 
  crear, 
  actualizar, 
  validarUbicacion,
  plantasDisponibles,
  bodegasDisponibles
} = useUbicaciones()

// Estado del formulario - solo campos que existen en el schema
const formData = reactive({
  nombre: '',
  planta: '',
  bodega_deposito: '',
  activo: true
})

const errors = reactive({})
const submitting = ref(false)

// Computed
const isFormValid = computed(() => {
  const hasRequiredFields = formData.nombre?.trim() && formData.planta && formData.bodega_deposito
  const hasNoErrors = Object.keys(errors).length === 0
  
  return hasRequiredFields && hasNoErrors
})

// Watchers
watch(() => props.ubicacion, (newUbicacion) => {
  if (newUbicacion) {
    Object.assign(formData, {
      nombre: newUbicacion.nombre || '',
      planta: newUbicacion.planta || '',
      bodega_deposito: newUbicacion.bodega_deposito || '',
      activo: newUbicacion.activo !== undefined ? newUbicacion.activo : true
    })
  }
}, { immediate: true })

// Validar campos
const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])

  if (!formData.nombre?.trim()) {
    errors.nombre = 'El nombre de la ubicación es requerido'
  } else if (formData.nombre.length < 2) {
    errors.nombre = 'El nombre debe tener al menos 2 caracteres'
  } else if (formData.nombre.length > 100) {
    errors.nombre = 'El nombre no puede exceder 100 caracteres'
  }

  if (!formData.planta) {
    errors.planta = 'La planta es requerida'
  }

  if (!formData.bodega_deposito) {
    errors.bodega_deposito = 'La bodega/depósito es requerida'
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
    
    // Solo incluir campos que existen en el schema
    const ubicacionData = {
      nombre: formData.nombre.trim(),
      planta: formData.planta,
      bodega_deposito: formData.bodega_deposito,
      activo: formData.activo
    }

    let result
    if (props.isEditing) {
      result = await actualizar(props.ubicacion.id, ubicacionData)
    } else {
      result = await crear(ubicacionData)
    }

    emit('saved', result)
    emit('close')
  } catch (error) {
    console.error('Error al guardar ubicación:', error)
    
    // Manejar errores de validación del servidor
    if (error.response?.status === 400 && error.response?.data?.errors) {
      Object.assign(errors, error.response.data.errors)
    }
  } finally {
    submitting.value = false
  }
}

// Limpiar formulario al cerrar
const resetForm = () => {
  Object.assign(formData, {
    nombre: '',
    planta: '',
    bodega_deposito: '',
    activo: true
  })
  Object.keys(errors).forEach(key => delete errors[key])
}

onMounted(() => {
  if (!props.isEditing) {
    resetForm()
  }
})
</script>