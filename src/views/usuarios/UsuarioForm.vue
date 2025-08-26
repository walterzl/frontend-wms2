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
              {{ isEditing ? 'Editar Usuario' : 'Crear Nuevo Usuario' }}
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
              <!-- Nombre de Usuario -->
              <div>
                <label for="nombre_usuario" class="block text-sm font-medium text-gray-700">
                  Nombre de Usuario <span class="text-red-500">*</span>
                </label>
                <div class="relative mt-1">
                  <input
                    id="nombre_usuario"
                    v-model="formData.nombre_usuario"
                    type="text"
                    required
                    placeholder="Ej: juan.perez"
                    class="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    :class="{
                      'border-red-500': errors.nombre_usuario || usuarioError,
                      'border-green-500': formData.nombre_usuario && !errors.nombre_usuario && !usuarioError && usuarioValidated
                    }"
                    @input="validateUsuario"
                    @blur="validateUsuario"
                  />
                  
                  <!-- Icono de estado -->
                  <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <svg
                      v-if="usuarioValidating"
                      class="h-5 w-5 text-gray-400 animate-spin"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <svg
                      v-else-if="formData.nombre_usuario && !errors.nombre_usuario && !usuarioError && usuarioValidated"
                      class="h-5 w-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <svg
                      v-else-if="errors.nombre_usuario || usuarioError"
                      class="h-5 w-5 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>
                <p v-if="errors.nombre_usuario || usuarioError" class="mt-1 text-sm text-red-600">
                  {{ errors.nombre_usuario || usuarioError }}
                </p>
                <p v-else-if="formData.nombre_usuario && usuarioValidated" class="mt-1 text-sm text-green-600">
                  Nombre de usuario disponible
                </p>
              </div>

              <!-- Nombre Completo -->
              <div>
                <label for="nombre_completo" class="block text-sm font-medium text-gray-700">
                  Nombre Completo <span class="text-red-500">*</span>
                </label>
                <input
                  id="nombre_completo"
                  v-model="formData.nombre_completo"
                  type="text"
                  required
                  placeholder="Ej: Juan Carlos Pérez González"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.nombre_completo
                  }"
                />
                <p v-if="errors.nombre_completo" class="mt-1 text-sm text-red-600">
                  {{ errors.nombre_completo }}
                </p>
              </div>

              <!-- Email -->
              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">
                  Email <span class="text-red-500">*</span>
                </label>
                <div class="relative mt-1">
                  <input
                    id="email"
                    v-model="formData.email"
                    type="email"
                    required
                    placeholder="Ej: juan.perez@empresa.com"
                    class="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    :class="{
                      'border-red-500': errors.email || emailError,
                      'border-green-500': formData.email && !errors.email && !emailError && emailValidated
                    }"
                    @input="validateEmail"
                    @blur="validateEmail"
                  />
                  
                  <!-- Icono de estado -->
                  <div class="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <svg
                      v-if="emailValidating"
                      class="h-5 w-5 text-gray-400 animate-spin"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <svg
                      v-else-if="formData.email && !errors.email && !emailError && emailValidated"
                      class="h-5 w-5 text-green-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <svg
                      v-else-if="errors.email || emailError"
                      class="h-5 w-5 text-red-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                </div>
                <p v-if="errors.email || emailError" class="mt-1 text-sm text-red-600">
                  {{ errors.email || emailError }}
                </p>
                <p v-else-if="formData.email && emailValidated" class="mt-1 text-sm text-green-600">
                  Email disponible
                </p>
              </div>

              <!-- Password (solo para crear nuevos usuarios) -->
              <div v-if="!isEditing">
                <label for="password" class="block text-sm font-medium text-gray-700">
                  Contraseña <span class="text-red-500">*</span>
                </label>
                <div class="relative mt-1">
                  <input
                    id="password"
                    v-model="formData.password"
                    :type="showPassword ? 'text' : 'password'"
                    required
                    placeholder="Mínimo 8 caracteres"
                    class="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    :class="{
                      'border-red-500': errors.password
                    }"
                  />
                  <button
                    type="button"
                    @click="showPassword = !showPassword"
                    class="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    <svg v-if="showPassword" class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L8.464 8.464M9.878 9.878L6.636 6.636m7.071 7.071l2.122 2.122m0 0l2.121 2.121M17.707 17.707L21.849 21.849m-4.242-4.242L15.485 15.485" />
                    </svg>
                    <svg v-else class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
                <p v-if="errors.password" class="mt-1 text-sm text-red-600">
                  {{ errors.password }}
                </p>
              </div>

              <!-- Rol -->
              <div>
                <label for="rol" class="block text-sm font-medium text-gray-700">
                  Rol <span class="text-red-500">*</span>
                </label>
                <select
                  id="rol"
                  v-model="formData.rol"
                  required
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.rol
                  }"
                >
                  <option value="">Selecciona un rol</option>
                  <option value="operador">Operador</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="admin">Administrador</option>
                </select>
                <p v-if="errors.rol" class="mt-1 text-sm text-red-600">
                  {{ errors.rol }}
                </p>
              </div>

              <!-- Planta Asignada -->
              <div>
                <label for="planta_asignada" class="block text-sm font-medium text-gray-700">
                  Planta Asignada
                </label>
                <select
                  id="planta_asignada"
                  v-model="formData.planta_asignada"
                  class="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  :class="{
                    'border-red-500': errors.planta_asignada
                  }"
                >
                  <option value="">Sin planta asignada</option>
                  <option v-for="planta in plantasDisponibles" :key="planta" :value="planta">
                    {{ planta }}
                  </option>
                </select>
                <p v-if="errors.planta_asignada" class="mt-1 text-sm text-red-600">
                  {{ errors.planta_asignada }}
                </p>
              </div>

              <!-- Estado Activo -->
              <div class="flex items-center">
                <input
                  id="activo"
                  v-model="formData.activo"
                  type="checkbox"
                  class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label for="activo" class="ml-2 block text-sm text-gray-700">
                  Usuario activo
                </label>
              </div>
            </div>

            <!-- Botones -->
            <div class="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                @click="$emit('close')"
                class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                :disabled="submitting"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="submitting || !isFormValid"
              >
                <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ submitting ? 'Guardando...' : (isEditing ? 'Actualizar Usuario' : 'Crear Usuario') }}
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
import { useUsuarios } from '@/composables/useUsuarios'

const props = defineProps({
  usuario: {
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
const { crear, actualizar, validarUsuarioUnico, validarEmailUnico } = useUsuarios()

// Estado del formulario
const formData = reactive({
  nombre_usuario: '',
  nombre_completo: '',
  email: '',
  password: '',
  rol: 'operador',
  planta_asignada: '',
  activo: true
})

const errors = reactive({})
const submitting = ref(false)
const showPassword = ref(false)

// Estados de validación
const usuarioError = ref('')
const usuarioValidating = ref(false)
const usuarioValidated = ref(false)
const usuarioTimeout = ref(null)

const emailError = ref('')
const emailValidating = ref(false)
const emailValidated = ref(false)
const emailTimeout = ref(null)

// Plantas disponibles (esto podría venir de un composable o API)
const plantasDisponibles = ref([
  'Rancagua',
  'Chimbarongo'
])

// Computed
const isFormValid = computed(() => {
  const requiredFields = ['nombre_usuario', 'nombre_completo', 'email', 'rol']
  if (!props.isEditing) {
    requiredFields.push('password')
  }
  
  const hasRequiredFields = requiredFields.every(field => formData[field]?.trim())
  const hasNoErrors = Object.keys(errors).length === 0
  const hasNoValidationErrors = !usuarioError.value && !emailError.value
  const isValidated = usuarioValidated.value && emailValidated.value
  
  return hasRequiredFields && hasNoErrors && hasNoValidationErrors && isValidated
})

// Watchers
watch(() => props.usuario, (newUsuario) => {
  if (newUsuario) {
    Object.assign(formData, {
      nombre_usuario: newUsuario.nombre_usuario || '',
      nombre_completo: newUsuario.nombre_completo || '',
      email: newUsuario.email || '',
      password: '',
      rol: newUsuario.rol || 'operador',
      planta_asignada: newUsuario.planta_asignada || '',
      activo: newUsuario.activo !== undefined ? newUsuario.activo : true
    })
    
    // Para edición, marcar como validado si no cambió
    if (props.isEditing) {
      usuarioValidated.value = true
      emailValidated.value = true
    }
  }
}, { immediate: true })

// Métodos de validación
const validateUsuario = async () => {
  const usuario = formData.nombre_usuario?.trim()
  
  if (!usuario) {
    usuarioError.value = ''
    usuarioValidated.value = false
    return
  }

  if (usuario.length < 3) {
    usuarioError.value = 'El nombre de usuario debe tener al menos 3 caracteres'
    usuarioValidated.value = false
    return
  }

  // Si estamos editando y el usuario no ha cambiado, no validar
  if (props.isEditing && props.usuario?.nombre_usuario === usuario) {
    usuarioError.value = ''
    usuarioValidated.value = true
    return
  }

  // Debounce la validación
  if (usuarioTimeout.value) {
    clearTimeout(usuarioTimeout.value)
  }

  usuarioTimeout.value = setTimeout(async () => {
    try {
      usuarioValidating.value = true
      usuarioError.value = ''

      const isAvailable = await validarUsuarioUnico(usuario)
      
      if (!isAvailable) {
        usuarioError.value = 'Este nombre de usuario ya está en uso'
        usuarioValidated.value = false
      } else {
        usuarioError.value = ''
        usuarioValidated.value = true
      }
    } catch (error) {
      console.warn('Error validando usuario:', error)
      usuarioError.value = ''
      usuarioValidated.value = true
    } finally {
      usuarioValidating.value = false
    }
  }, 500)
}

const validateEmail = async () => {
  const email = formData.email?.trim()
  
  if (!email) {
    emailError.value = ''
    emailValidated.value = false
    return
  }

  // Validar formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    emailError.value = 'Formato de email inválido'
    emailValidated.value = false
    return
  }

  // Si estamos editando y el email no ha cambiado, no validar
  if (props.isEditing && props.usuario?.email === email) {
    emailError.value = ''
    emailValidated.value = true
    return
  }

  // Debounce la validación
  if (emailTimeout.value) {
    clearTimeout(emailTimeout.value)
  }

  emailTimeout.value = setTimeout(async () => {
    try {
      emailValidating.value = true
      emailError.value = ''

      const isAvailable = await validarEmailUnico(email)
      
      if (!isAvailable) {
        emailError.value = 'Este email ya está en uso'
        emailValidated.value = false
      } else {
        emailError.value = ''
        emailValidated.value = true
      }
    } catch (error) {
      console.warn('Error validando email:', error)
      emailError.value = ''
      emailValidated.value = true
    } finally {
      emailValidating.value = false
    }
  }, 500)
}

// Validar campos
const validateForm = () => {
  Object.keys(errors).forEach(key => delete errors[key])

  if (!formData.nombre_usuario?.trim()) {
    errors.nombre_usuario = 'El nombre de usuario es requerido'
  }

  if (!formData.nombre_completo?.trim()) {
    errors.nombre_completo = 'El nombre completo es requerido'
  }

  if (!formData.email?.trim()) {
    errors.email = 'El email es requerido'
  }

  if (!formData.rol) {
    errors.rol = 'El rol es requerido'
  }

  if (!props.isEditing && !formData.password?.trim()) {
    errors.password = 'La contraseña es requerida'
  }

  if (!props.isEditing && formData.password && formData.password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres'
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
    
    const usuarioData = {
      nombre_usuario: formData.nombre_usuario.trim(),
      nombre_completo: formData.nombre_completo.trim(),
      email: formData.email.trim(),
      rol: formData.rol,
      planta_asignada: formData.planta_asignada || null,
      activo: formData.activo
    }

    if (!props.isEditing && formData.password) {
      usuarioData.password = formData.password
    }

    let savedUsuario
    if (props.isEditing) {
      savedUsuario = await actualizar(props.usuario.id, usuarioData)
    } else {
      savedUsuario = await crear(usuarioData)
    }

    emit('saved', savedUsuario)
  } catch (error) {
    console.error('Error guardando usuario:', error)
    // El error ya debe estar manejado en el composable
  } finally {
    submitting.value = false
  }
}

// Lifecycle
onMounted(() => {
  // Si no estamos editando, marcar validaciones como pendientes
  if (!props.isEditing) {
    usuarioValidated.value = false
    emailValidated.value = false
  }
})
</script>