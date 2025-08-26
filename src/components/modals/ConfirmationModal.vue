<template>
  <BaseModal
    :show="show"
    :title="modalTitle"
    :subtitle="modalSubtitle"
    :type="type"
    :loading="loading"
    :confirm-text="confirmText"
    :cancel-text="cancelText"
    :loading-text="loadingText"
    size="sm"
    @close="handleCancel"
    @confirm="handleConfirm"
    @cancel="handleCancel"
  >
    <div class="flex items-start space-x-4">
      <!-- Icono -->
      <div class="flex-shrink-0">
        <div
          class="flex h-12 w-12 items-center justify-center rounded-full"
          :class="iconContainerClass"
        >
          <svg class="h-6 w-6" :class="iconClass" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path v-if="type === 'danger'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.98-.833-2.75 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            <path v-else-if="type === 'warning'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path v-else-if="type === 'success'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path v-else-if="type === 'info'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      <!-- Contenido -->
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-gray-900 mb-2">
          {{ modalTitle }}
        </h3>
        <p class="text-sm text-gray-600 mb-4">
          {{ message }}
        </p>
        
        <!-- Detalles adicionales -->
        <div v-if="details && details.length > 0" class="bg-gray-50 rounded-md p-3 mb-4">
          <h4 class="text-sm font-medium text-gray-900 mb-2">Detalles:</h4>
          <ul class="text-sm text-gray-700 space-y-1">
            <li v-for="detail in details" :key="detail" class="flex items-start">
              <span class="text-gray-400 mr-2">•</span>
              {{ detail }}
            </li>
          </ul>
        </div>

        <!-- Item específico -->
        <div v-if="item" class="bg-gray-50 rounded-md p-3 mb-4">
          <div class="text-sm">
            <span class="font-medium text-gray-900">{{ itemLabel }}:</span>
            <span class="text-gray-700 ml-1">{{ itemValue }}</span>
          </div>
        </div>

        <!-- Advertencia adicional -->
        <div v-if="warning" class="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-4">
          <div class="flex">
            <svg class="h-5 w-5 text-yellow-400 mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.98-.833-2.75 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p class="text-sm text-yellow-700">{{ warning }}</p>
          </div>
        </div>
      </div>
    </div>
  </BaseModal>
</template>

<script setup>
import { defineProps, defineEmits, computed } from 'vue'
import BaseModal from './BaseModal.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'danger', 'warning', 'success', 'info'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    required: true
  },
  details: {
    type: Array,
    default: () => []
  },
  item: {
    type: Object,
    default: null
  },
  itemLabel: {
    type: String,
    default: 'Elemento'
  },
  warning: {
    type: String,
    default: ''
  },
  confirmText: {
    type: String,
    default: 'Confirmar'
  },
  cancelText: {
    type: String,
    default: 'Cancelar'
  },
  loadingText: {
    type: String,
    default: 'Procesando...'
  },
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['confirm', 'cancel'])

// Título del modal basado en el tipo
const modalTitle = computed(() => {
  if (props.title) return props.title
  
  const titles = {
    danger: 'Confirmar eliminación',
    warning: 'Advertencia',
    success: 'Confirmación',
    info: 'Información',
    default: 'Confirmación'
  }
  return titles[props.type] || titles.default
})

// Subtítulo del modal
const modalSubtitle = computed(() => {
  const subtitles = {
    danger: 'Esta acción no se puede deshacer',
    warning: 'Por favor revisa la información',
    success: 'Operación completada',
    info: 'Información importante',
    default: 'Por favor confirma tu acción'
  }
  return subtitles[props.type] || subtitles.default
})

// Clases del contenedor del icono
const iconContainerClass = computed(() => {
  const classes = {
    danger: 'bg-red-100',
    warning: 'bg-yellow-100',
    success: 'bg-green-100',
    info: 'bg-blue-100',
    default: 'bg-gray-100'
  }
  return classes[props.type] || classes.default
})

// Clases del icono
const iconClass = computed(() => {
  const classes = {
    danger: 'text-red-600',
    warning: 'text-yellow-600',
    success: 'text-green-600',
    info: 'text-blue-600',
    default: 'text-gray-600'
  }
  return classes[props.type] || classes.default
})

// Valor del item para mostrar
const itemValue = computed(() => {
  if (!props.item) return ''
  
  // Buscar un campo apropiado para mostrar
  const displayFields = ['nombre', 'titulo', 'descripcion', 'email', 'codigo', 'id']
  
  for (const field of displayFields) {
    if (props.item[field]) {
      return props.item[field]
    }
  }
  
  // Si no encuentra ningún campo, mostrar el ID o primer valor
  return props.item.id || Object.values(props.item)[0] || 'N/A'
})

// Manejadores de eventos
const handleConfirm = () => {
  emit('confirm')
}

const handleCancel = () => {
  emit('cancel')
}
</script>