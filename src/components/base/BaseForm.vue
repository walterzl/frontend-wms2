<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <!-- Título del formulario -->
    <div class="mb-6">
      <h2 class="text-2xl font-semibold text-gray-900">
        {{ isEditing ? `Editar ${itemName}` : `Crear ${itemName}` }}
      </h2>
      <p class="mt-1 text-sm text-gray-600">
        {{ isEditing ? 'Modifica los campos necesarios' : 'Completa los campos requeridos' }}
      </p>
    </div>

    <!-- Campos del formulario -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div
        v-for="field in fields"
        :key="field.name"
        :class="field.fullWidth ? 'md:col-span-2' : 'col-span-1'"
      >
        <!-- Campo de texto -->
        <div v-if="field.type === 'text' || field.type === 'email' || field.type === 'password'" class="form-group">
          <label :for="field.name" class="form-label">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <input
            :id="field.name"
            v-model="formData[field.name]"
            :type="field.type"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :required="field.required"
            class="form-input"
            :class="{
              'border-red-500': errors[field.name],
              'bg-gray-100': field.disabled
            }"
          />
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Campo numérico -->
        <div v-else-if="field.type === 'number'" class="form-group">
          <label :for="field.name" class="form-label">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <input
            :id="field.name"
            v-model.number="formData[field.name]"
            type="number"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :required="field.required"
            :min="field.min"
            :max="field.max"
            :step="field.step || 1"
            class="form-input"
            :class="{
              'border-red-500': errors[field.name],
              'bg-gray-100': field.disabled
            }"
          />
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Campo de fecha -->
        <div v-else-if="field.type === 'date' || field.type === 'datetime-local'" class="form-group">
          <label :for="field.name" class="form-label">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <input
            :id="field.name"
            v-model="formData[field.name]"
            :type="field.type"
            :disabled="field.disabled"
            :required="field.required"
            class="form-input"
            :class="{
              'border-red-500': errors[field.name],
              'bg-gray-100': field.disabled
            }"
          />
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Select -->
        <div v-else-if="field.type === 'select'" class="form-group">
          <label :for="field.name" class="form-label">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <select
            :id="field.name"
            v-model="formData[field.name]"
            :disabled="field.disabled"
            :required="field.required"
            class="form-input"
            :class="{
              'border-red-500': errors[field.name],
              'bg-gray-100': field.disabled
            }"
          >
            <option value="" disabled>{{ field.placeholder || 'Selecciona una opción' }}</option>
            <option
              v-for="option in field.options"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Textarea -->
        <div v-else-if="field.type === 'textarea'" class="form-group">
          <label :for="field.name" class="form-label">
            {{ field.label }}
            <span v-if="field.required" class="text-red-500">*</span>
          </label>
          <textarea
            :id="field.name"
            v-model="formData[field.name]"
            :placeholder="field.placeholder"
            :disabled="field.disabled"
            :required="field.required"
            :rows="field.rows || 3"
            class="form-input resize-none"
            :class="{
              'border-red-500': errors[field.name],
              'bg-gray-100': field.disabled
            }"
          ></textarea>
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Checkbox -->
        <div v-else-if="field.type === 'checkbox'" class="form-group">
          <div class="flex items-center">
            <input
              :id="field.name"
              v-model="formData[field.name]"
              type="checkbox"
              :disabled="field.disabled"
              class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              :class="{
                'border-red-500': errors[field.name]
              }"
            />
            <label :for="field.name" class="ml-2 block text-sm text-gray-900">
              {{ field.label }}
              <span v-if="field.required" class="text-red-500">*</span>
            </label>
          </div>
          <span v-if="errors[field.name]" class="form-error">
            {{ errors[field.name] }}
          </span>
        </div>

        <!-- Campo personalizado -->
        <div v-else class="form-group">
          <slot :name="`field.${field.name}`" :field="field" :value="formData[field.name]" :error="errors[field.name]">
            <!-- Fallback para campos no reconocidos -->
            <label :for="field.name" class="form-label">
              {{ field.label }}
              <span v-if="field.required" class="text-red-500">*</span>
            </label>
            <input
              :id="field.name"
              v-model="formData[field.name]"
              type="text"
              :placeholder="field.placeholder"
              :disabled="field.disabled"
              :required="field.required"
              class="form-input"
              :class="{
                'border-red-500': errors[field.name],
                'bg-gray-100': field.disabled
              }"
            />
            <span v-if="errors[field.name]" class="form-error">
              {{ errors[field.name] }}
            </span>
          </slot>
        </div>
      </div>
    </div>

    <!-- Botones de acción -->
    <div class="flex justify-end space-x-3 pt-6 border-t border-gray-200">
      <button
        type="button"
        @click="$emit('cancel')"
        :disabled="loading"
        class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Cancelar
      </button>
      <button
        type="submit"
        :disabled="loading"
        class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
      >
        <svg v-if="loading" class="animate-spin h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        {{ loading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear') }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { defineProps, defineEmits, ref, reactive, watch, nextTick } from 'vue'

const props = defineProps({
  itemName: {
    type: String,
    required: true
  },
  fields: {
    type: Array,
    required: true
  },
  initialData: {
    type: Object,
    default: () => ({})
  },
  isEditing: {
    type: Boolean,
    default: false
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['submit', 'cancel'])

// Estado reactivo del formulario
const formData = reactive({})
const errors = ref({})

// Inicializar datos del formulario
const initializeFormData = () => {
  // Limpiar datos existentes
  Object.keys(formData).forEach(key => {
    delete formData[key]
  })
  
  // Establecer valores por defecto
  props.fields.forEach(field => {
    if (props.initialData && props.initialData[field.name] !== undefined) {
      formData[field.name] = props.initialData[field.name]
    } else {
      // Valores por defecto según el tipo
      switch (field.type) {
        case 'checkbox':
          formData[field.name] = field.default || false
          break
        case 'number':
          formData[field.name] = field.default || 0
          break
        case 'select':
          formData[field.name] = field.default || ''
          break
        default:
          formData[field.name] = field.default || ''
      }
    }
  })
}

// Validar formulario
const validateForm = () => {
  const newErrors = {}
  
  props.fields.forEach(field => {
    const value = formData[field.name]
    
    // Validación de campos requeridos
    if (field.required && (!value || value === '')) {
      newErrors[field.name] = `${field.label} es requerido`
    }
    
    // Validación de email
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        newErrors[field.name] = 'Email no válido'
      }
    }
    
    // Validación de números
    if (field.type === 'number' && value !== '' && value !== null) {
      if (field.min !== undefined && value < field.min) {
        newErrors[field.name] = `El valor debe ser mayor o igual a ${field.min}`
      }
      if (field.max !== undefined && value > field.max) {
        newErrors[field.name] = `El valor debe ser menor o igual a ${field.max}`
      }
    }
    
    // Validaciones personalizadas
    if (field.validate && typeof field.validate === 'function') {
      const validationResult = field.validate(value, formData)
      if (validationResult !== true) {
        newErrors[field.name] = validationResult
      }
    }
  })
  
  errors.value = newErrors
  return Object.keys(newErrors).length === 0
}

// Manejar envío del formulario
const handleSubmit = () => {
  if (validateForm()) {
    emit('submit', { ...formData })
  }
}

// Watchers
watch(() => props.initialData, () => {
  initializeFormData()
}, { immediate: true, deep: true })

watch(() => props.fields, () => {
  initializeFormData()
}, { immediate: true })

// Limpiar errores cuando el usuario empiece a escribir
watch(formData, () => {
  if (Object.keys(errors.value).length > 0) {
    nextTick(() => {
      Object.keys(errors.value).forEach(key => {
        if (formData[key] !== '' && formData[key] !== null && formData[key] !== undefined) {
          delete errors.value[key]
        }
      })
    })
  }
}, { deep: true })
</script>

<style scoped>
.form-group {
  @apply space-y-1;
}

.form-label {
  @apply block text-sm font-medium text-gray-700;
}

.form-input {
  @apply mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm;
}

.form-error {
  @apply text-red-600 text-sm;
}
</style>