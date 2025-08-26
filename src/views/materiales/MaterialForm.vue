<template>
  <BaseForm
    item-name="Material"
    :fields="formFields"
    :initial-data="initialData"
    :is-editing="isEditing"
    :loading="loading"
    @submit="handleSubmit"
    @cancel="$emit('cancel')"
  >
    <!-- Campo personalizado para código con validación en tiempo real -->
    <template #field.codigo="{ field, value, error }">
      <div class="form-group">
        <label :for="field.name" class="form-label">
          {{ field.label }}
          <span class="text-red-500">*</span>
        </label>
        <div class="relative">
          <input
            :id="field.name"
            v-model="localFormData.codigo"
            type="text"
            :placeholder="field.placeholder"
            :required="field.required"
            class="form-input pr-10"
            :class="{
              'border-red-500': error || codigoError,
              'border-green-500': value && !error && !codigoError && codigoValidated,
              'bg-gray-100': field.disabled
            }"
            @input="validateCodigo"
            @blur="validateCodigo"
          />
          <!-- Icono de estado -->
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
            <svg
              v-if="codigoValidating"
              class="h-5 w-5 text-gray-400 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <svg
              v-else-if="value && !error && !codigoError && codigoValidated"
              class="h-5 w-5 text-green-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            <svg
              v-else-if="error || codigoError"
              class="h-5 w-5 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
        </div>
        <span v-if="error || codigoError" class="form-error">
          {{ error || codigoError }}
        </span>
        <span v-else-if="value && codigoValidated" class="text-green-600 text-sm">
          Código disponible
        </span>
      </div>
    </template>

    <!-- Campo personalizado para peso con unidades -->
    <template #field.pesoNeto="{ field, value, error }">
      <div class="form-group">
        <label :for="field.name" class="form-label">
          {{ field.label }}
        </label>
        <div class="relative">
          <input
            :id="field.name"
            v-model.number="localFormData.pesoNeto"
            type="number"
            :placeholder="field.placeholder"
            :min="field.min"
            :max="field.max"
            :step="field.step"
            class="form-input pr-12"
            :class="{
              'border-red-500': error
            }"
          />
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span class="text-gray-500 sm:text-sm">kg</span>
          </div>
        </div>
        <span v-if="error" class="form-error">
          {{ error }}
        </span>
      </div>
    </template>

    <!-- Campo personalizado para volumen con unidades -->
    <template #field.volumen="{ field, value, error }">
      <div class="form-group">
        <label :for="field.name" class="form-label">
          {{ field.label }}
        </label>
        <div class="relative">
          <input
            :id="field.name"
            v-model.number="localFormData.volumen"
            type="number"
            :placeholder="field.placeholder"
            :min="field.min"
            :max="field.max"
            :step="field.step"
            class="form-input pr-12"
            :class="{
              'border-red-500': error
            }"
          />
          <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <span class="text-gray-500 sm:text-sm">L</span>
          </div>
        </div>
        <span v-if="error" class="form-error">
          {{ error }}
        </span>
      </div>
    </template>
  </BaseForm>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue'
import { useMateriales } from '@/composables/useMateriales'
import BaseForm from '@/components/base/BaseForm.vue'

const props = defineProps({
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

// Obtener configuración del composable
const { formFields } = useMateriales()

// Estado local para validaciones personalizadas
const localFormData = reactive({
  codigo: '',
  nombre: '',
  descripcion: '',
  unidadMedida: '',
  pesoNeto: null,
  volumen: null,
  activo: true
})

// Estado de validación de código
const codigoError = ref('')
const codigoValidating = ref(false)
const codigoValidated = ref(false)
const codigoTimeout = ref(null)

// Inicializar datos del formulario
watch(() => props.initialData, (newData) => {
  if (newData) {
    Object.keys(localFormData).forEach(key => {
      if (newData[key] !== undefined) {
        localFormData[key] = newData[key]
      }
    })
  }
}, { immediate: true, deep: true })

// Validación de código único
const validateCodigo = async () => {
  const codigo = localFormData.codigo?.trim()
  
  if (!codigo) {
    codigoError.value = ''
    codigoValidated.value = false
    return
  }

  if (codigo.length < 3) {
    codigoError.value = 'El código debe tener al menos 3 caracteres'
    codigoValidated.value = false
    return
  }

  // Si estamos editando y el código no ha cambiado, no validar
  if (props.isEditing && props.initialData?.codigo === codigo) {
    codigoError.value = ''
    codigoValidated.value = true
    return
  }

  // Debounce la validación
  if (codigoTimeout.value) {
    clearTimeout(codigoTimeout.value)
  }

  codigoTimeout.value = setTimeout(async () => {
    try {
      codigoValidating.value = true
      codigoError.value = ''

      // Simulación de llamada a API para validar código único
      // En producción, esto sería una llamada real al backend
      const response = await fetch(`/api/materiales/validate-codigo?codigo=${encodeURIComponent(codigo)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (!data.available) {
          codigoError.value = 'Este código ya está en uso'
          codigoValidated.value = false
        } else {
          codigoError.value = ''
          codigoValidated.value = true
        }
      } else {
        // Si la API no está disponible, asumir que es válido
        codigoError.value = ''
        codigoValidated.value = true
      }
    } catch (error) {
      // En caso de error de red, asumir que es válido
      console.warn('Error validando código:', error)
      codigoError.value = ''
      codigoValidated.value = true
    } finally {
      codigoValidating.value = false
    }
  }, 500) // Esperar 500ms después de que el usuario deje de escribir
}

// Calcular si el formulario es válido
const isFormValid = computed(() => {
  return localFormData.codigo && 
         localFormData.nombre && 
         localFormData.unidadMedida &&
         !codigoError.value &&
         codigoValidated.value
})

// Manejar envío del formulario
const handleSubmit = (formData) => {
  if (!isFormValid.value) {
    return
  }

  // Limpiar valores null/undefined para números
  const cleanedData = {
    ...formData,
    pesoNeto: formData.pesoNeto || null,
    volumen: formData.volumen || null
  }

  emit('submit', cleanedData)
}

// Limpiar timeout al desmontar el componente
import { onUnmounted } from 'vue'

onUnmounted(() => {
  if (codigoTimeout.value) {
    clearTimeout(codigoTimeout.value)
  }
})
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