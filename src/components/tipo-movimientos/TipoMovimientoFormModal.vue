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
      <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <form @submit.prevent="handleSubmit">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <!-- Header -->
            <div class="flex items-start justify-between mb-4">
              <div>
                <h3 class="text-lg font-medium text-gray-900" id="modal-title">
                  {{ isEditing ? 'Editar Tipo de Movimiento' : 'Crear Nuevo Tipo de Movimiento' }}
                </h3>
                <p class="text-sm text-gray-500">
                  {{ isEditing ? 'Modifica los datos del tipo de movimiento' : 'Ingresa los datos del nuevo tipo de movimiento' }}
                </p>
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

            <!-- Formulario -->
            <div class="space-y-4">
              <!-- Nombre Tipo Movimiento -->
              <div>
                <label for="nombre" class="block text-sm font-medium text-gray-700">
                  Nombre del Tipo de Movimiento *
                </label>
                <input
                  type="text"
                  id="nombre"
                  v-model="form.nombre"
                  :disabled="loading"
                  required
                  maxlength="100"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.nombre,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Ej: Recepción de Material"
                />
                <p v-if="errors.nombre" class="mt-2 text-sm text-red-600">
                  {{ errors.nombre }}
                </p>
                <p class="mt-1 text-sm text-gray-500">
                  {{ form.nombre ? form.nombre.length : 0 }}/100 caracteres
                </p>
              </div>

              <!-- Descripción -->
              <div>
                <label for="descripcion" class="block text-sm font-medium text-gray-700">
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  v-model="form.descripcion"
                  :disabled="loading"
                  rows="3"
                  maxlength="500"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.descripcion,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Descripción detallada del tipo de movimiento (opcional)"
                ></textarea>
                <p v-if="errors.descripcion" class="mt-2 text-sm text-red-600">
                  {{ errors.descripcion }}
                </p>
                <p class="mt-1 text-sm text-gray-500">
                  {{ form.descripcion ? form.descripcion.length : 0 }}/500 caracteres
                </p>
              </div>
            </div>

            <!-- Error general -->
            <div v-if="error" class="mt-4 rounded-md bg-red-50 p-4">
              <div class="flex">
                <div class="flex-shrink-0">
                  <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="ml-3">
                  <h3 class="text-sm font-medium text-red-800">
                    Error al {{ isEditing ? 'actualizar' : 'crear' }} tipo de movimiento
                  </h3>
                  <div class="mt-2 text-sm text-red-700">
                    {{ error }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="submit"
              :disabled="loading"
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? (isEditing ? 'Actualizando...' : 'Creando...') : (isEditing ? 'Actualizar Tipo' : 'Crear Tipo') }}
            </button>
            <button
              type="button"
              @click="$emit('close')"
              :disabled="loading"
              class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'

// Props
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

// Emits
const emit = defineEmits(['close', 'saved'])

// Estado reactivo
const loading = ref(false)
const error = ref('')

// Formulario
const form = reactive({
  nombre: '',
  descripcion: ''
})

// Errores
const errors = reactive({
  nombre: '',
  descripcion: ''
})

// API Base URL
const API_BASE = 'http://localhost:3000/WMS'

// Métodos
const validateForm = () => {
  // Limpiar errores previos
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })

  let isValid = true

  // Validar nombre
  if (!form.nombre.trim()) {
    errors.nombre = 'El nombre del tipo de movimiento es requerido'
    isValid = false
  } else if (form.nombre.length > 100) {
    errors.nombre = 'El nombre no puede exceder 100 caracteres'
    isValid = false
  }

  // Validar descripción (opcional)
  if (form.descripcion && form.descripcion.length > 500) {
    errors.descripcion = 'La descripción no puede exceder 500 caracteres'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  if (!validateForm()) {
    return
  }

  try {
    loading.value = true
    error.value = ''

    // Preparar datos para enviar
    const tipoMovimientoData = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null
    }

    let response
    let url = `${API_BASE}/tipo-movimientos-app`
    
    if (props.isEditing) {
      // Actualizar tipo de movimiento existente
      url += `/${props.tipoMovimiento.id}`
      response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(tipoMovimientoData)
      })
    } else {
      // Crear nuevo tipo de movimiento
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(tipoMovimientoData)
      })
    }

    if (!response.ok) {
      const errorData = await response.json()
      
      // Manejar errores de validación del backend
      if (errorData.errors && Array.isArray(errorData.errors)) {
        errorData.errors.forEach(err => {
          if (errors.hasOwnProperty(err.path)) {
            errors[err.path] = err.msg
          }
        })
        return
      }
      
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    
    if (data.success) {
      // Emitir evento de éxito
      emit('saved', data.data)
      
      // Mostrar mensaje de éxito
      console.log(`Tipo de movimiento ${props.isEditing ? 'actualizado' : 'creado'} exitosamente:`, data.data)
    } else {
      throw new Error(data.message || 'Error procesando la solicitud')
    }

  } catch (err) {
    console.error(`Error ${props.isEditing ? 'actualizando' : 'creando'} tipo de movimiento:`, err)
    error.value = err.message

    // Si es error de nombre duplicado, mostrarlo en el campo específico
    if (err.message.includes('nombre') || err.message.includes('duplicado')) {
      errors.nombre = 'Ya existe un tipo de movimiento con este nombre'
    }
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.nombre = ''
  form.descripcion = ''
  
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })
  
  error.value = ''
}

const loadFormData = () => {
  if (props.tipoMovimiento && props.isEditing) {
    form.nombre = props.tipoMovimiento.nombre || ''
    form.descripcion = props.tipoMovimiento.descripcion || ''
  } else {
    resetForm()
  }
}

// Watchers
watch(() => props.tipoMovimiento, () => {
  loadFormData()
}, { immediate: true })

watch(() => props.isEditing, () => {
  loadFormData()
})

// Lifecycle
onMounted(() => {
  loadFormData()
})
</script>