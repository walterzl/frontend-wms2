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
                  {{ isEditing ? 'Editar Material' : 'Crear Nuevo Material' }}
                </h3>
                <p class="text-sm text-gray-500">
                  {{ isEditing ? 'Modifica los datos del material' : 'Ingresa los datos del nuevo material' }}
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
              <!-- Código Ranco -->
              <div>
                <label for="codigo_ranco" class="block text-sm font-medium text-gray-700">
                  Código Ranco *
                </label>
                <input
                  type="text"
                  id="codigo_ranco"
                  v-model="form.codigo_ranco"
                  :disabled="loading"
                  required
                  maxlength="50"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.codigo_ranco,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Ej: MAT-001"
                />
                <p v-if="errors.codigo_ranco" class="mt-2 text-sm text-red-600">
                  {{ errors.codigo_ranco }}
                </p>
              </div>

              <!-- Nombre Material -->
              <div>
                <label for="nombre_material" class="block text-sm font-medium text-gray-700">
                  Nombre del Material *
                </label>
                <input
                  type="text"
                  id="nombre_material"
                  v-model="form.nombre_material"
                  :disabled="loading"
                  required
                  maxlength="300"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.nombre_material,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Ej: Cerezas Premium"
                />
                <p v-if="errors.nombre_material" class="mt-2 text-sm text-red-600">
                  {{ errors.nombre_material }}
                </p>
              </div>

              <!-- Clasificación -->
              <div>
                <label for="clasificacion" class="block text-sm font-medium text-gray-700">
                  Clasificación
                </label>
                <input
                  type="text"
                  id="clasificacion"
                  v-model="form.clasificacion"
                  :disabled="loading"
                  maxlength="50"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.clasificacion,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Ej: Materia Prima, Insumo"
                  list="clasificaciones"
                />
                <datalist id="clasificaciones">
                  <option v-for="clasificacion in clasificacionesSugeridas" :key="clasificacion" :value="clasificacion">
                    {{ clasificacion }}
                  </option>
                </datalist>
                <p v-if="errors.clasificacion" class="mt-2 text-sm text-red-600">
                  {{ errors.clasificacion }}
                </p>
              </div>

              <!-- Unidad de Medida -->
              <div>
                <label for="unidad_medida" class="block text-sm font-medium text-gray-700">
                  Unidad de Medida
                </label>
                <input
                  type="text"
                  id="unidad_medida"
                  v-model="form.unidad_medida"
                  :disabled="loading"
                  maxlength="50"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.unidad_medida,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Ej: kg, unidades, metros"
                  list="unidades"
                />
                <datalist id="unidades">
                  <option v-for="unidad in unidadesSugeridas" :key="unidad" :value="unidad">
                    {{ unidad }}
                  </option>
                </datalist>
                <p v-if="errors.unidad_medida" class="mt-2 text-sm text-red-600">
                  {{ errors.unidad_medida }}
                </p>
              </div>

              <!-- Frío -->
              <div>
                <label for="frio" class="block text-sm font-medium text-gray-700">
                  Requiere Frío
                </label>
                <select
                  id="frio"
                  v-model="form.frio"
                  :disabled="loading"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.frio,
                    'bg-gray-100': loading 
                  }"
                >
                  <option value="No">No</option>
                  <option value="Si">Sí</option>
                </select>
                <p v-if="errors.frio" class="mt-2 text-sm text-red-600">
                  {{ errors.frio }}
                </p>
              </div>

              <!-- Código Nombre -->
              <div>
                <label for="cod_nombre" class="block text-sm font-medium text-gray-700">
                  Código Nombre
                </label>
                <textarea
                  id="cod_nombre"
                  v-model="form.cod_nombre"
                  :disabled="loading"
                  maxlength="400"
                  rows="3"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{ 
                    'border-red-300': errors.cod_nombre,
                    'bg-gray-100': loading 
                  }"
                  placeholder="Descripción adicional del material..."
                />
                <p v-if="errors.cod_nombre" class="mt-2 text-sm text-red-600">
                  {{ errors.cod_nombre }}
                </p>
                <p class="mt-1 text-sm text-gray-500">
                  {{ form.cod_nombre ? form.cod_nombre.length : 0 }}/400 caracteres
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
                    Error al {{ isEditing ? 'actualizar' : 'crear' }} material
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
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ loading ? (isEditing ? 'Actualizando...' : 'Creando...') : (isEditing ? 'Actualizar Material' : 'Crear Material') }}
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
import { ref, reactive, computed, onMounted, watch } from 'vue'

// Props
const props = defineProps({
  material: {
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
  codigo_ranco: '',
  nombre_material: '',
  clasificacion: '',
  unidad_medida: '',
  frio: 'No',
  cod_nombre: ''
})

// Errores
const errors = reactive({
  codigo_ranco: '',
  nombre_material: '',
  clasificacion: '',
  unidad_medida: '',
  frio: '',
  cod_nombre: ''
})

// Sugerencias dinámicas
const clasificacionesSugeridas = ref([
  'Materia Prima',
  'Insumo',
  'Herramienta',
  'Equipo',
  'Envase',
  'Embalaje',
  'Producto Terminado'
])

const unidadesSugeridas = ref([
  'kg',
  'unidades',
  'metros',
  'litros',
  'cajas',
  'pallets',
  'toneladas',
  'gramos'
])

// API Base URL
const API_BASE = 'http://localhost:3000/WMS'

// Métodos
const validateForm = () => {
  // Limpiar errores previos
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })

  let isValid = true

  // Validar código ranco
  if (!form.codigo_ranco.trim()) {
    errors.codigo_ranco = 'El código ranco es requerido'
    isValid = false
  } else if (form.codigo_ranco.length > 50) {
    errors.codigo_ranco = 'El código no puede exceder 50 caracteres'
    isValid = false
  }

  // Validar nombre material
  if (!form.nombre_material.trim()) {
    errors.nombre_material = 'El nombre del material es requerido'
    isValid = false
  } else if (form.nombre_material.length > 300) {
    errors.nombre_material = 'El nombre no puede exceder 300 caracteres'
    isValid = false
  }

  // Validar clasificación
  if (form.clasificacion && form.clasificacion.length > 50) {
    errors.clasificacion = 'La clasificación no puede exceder 50 caracteres'
    isValid = false
  }

  // Validar unidad de medida
  if (form.unidad_medida && form.unidad_medida.length > 50) {
    errors.unidad_medida = 'La unidad de medida no puede exceder 50 caracteres'
    isValid = false
  }

  // Validar frío
  if (form.frio && !['Si', 'No'].includes(form.frio)) {
    errors.frio = 'El campo frío debe ser "Si" o "No"'
    isValid = false
  }

  // Validar código nombre
  if (form.cod_nombre && form.cod_nombre.length > 400) {
    errors.cod_nombre = 'El código nombre no puede exceder 400 caracteres'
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
    const materialData = {
      codigo_ranco: form.codigo_ranco.trim(),
      nombre_material: form.nombre_material.trim(),
      clasificacion: form.clasificacion.trim() || null,
      unidad_medida: form.unidad_medida.trim() || null,
      frio: form.frio,
      cod_nombre: form.cod_nombre.trim() || null
    }

    let response
    let url = `${API_BASE}/materiales`
    
    if (props.isEditing) {
      // Actualizar material existente
      url += `/${props.material.id}`
      response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(materialData)
      })
    } else {
      // Crear nuevo material
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(materialData)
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
      console.log(`Material ${props.isEditing ? 'actualizado' : 'creado'} exitosamente:`, data.data)
    } else {
      throw new Error(data.message || 'Error procesando la solicitud')
    }

  } catch (err) {
    console.error(`Error ${props.isEditing ? 'actualizando' : 'creando'} material:`, err)
    error.value = err.message

    // Si es error de código duplicado, mostrarlo en el campo específico
    if (err.message.includes('código') || err.message.includes('duplicado')) {
      errors.codigo_ranco = 'Ya existe un material con este código'
    }
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  form.codigo_ranco = ''
  form.nombre_material = ''
  form.clasificacion = ''
  form.unidad_medida = ''
  form.frio = 'No'
  form.cod_nombre = ''
  
  Object.keys(errors).forEach(key => {
    errors[key] = ''
  })
  
  error.value = ''
}

const loadFormData = () => {
  if (props.material && props.isEditing) {
    form.codigo_ranco = props.material.codigo_ranco || ''
    form.nombre_material = props.material.nombre_material || ''
    form.clasificacion = props.material.clasificacion || ''
    form.unidad_medida = props.material.unidad_medida || ''
    form.frio = props.material.frio || 'No'
    form.cod_nombre = props.material.cod_nombre || ''
  } else {
    resetForm()
  }
}

// Watchers
watch(() => props.material, () => {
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