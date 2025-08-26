<template>
  <div v-if="loading" class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="text-center">
      <div class="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
      <p class="mt-4 text-gray-600">Verificando autenticación...</p>
    </div>
  </div>
  
  <div v-else-if="!isAuthenticated" class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Acceso requerido
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          Necesitas iniciar sesión para acceder a esta página
        </p>
      </div>
      
      <div class="mt-8 space-y-6">
        <div class="rounded-md shadow-sm space-y-4">
          <button
            @click="goToLogin"
            class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Ir al Login
          </button>
          
          <button
            @click="$router.go(-1)"
            class="group relative w-full flex justify-center py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Volver
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <div v-else-if="!hasPermission" class="min-h-screen flex items-center justify-center bg-gray-50">
    <div class="max-w-md w-full space-y-8">
      <div>
        <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Acceso denegado
        </h2>
        <p class="mt-2 text-center text-sm text-gray-600">
          No tienes permisos suficientes para acceder a esta página
        </p>
      </div>
      
      <div class="mt-8 space-y-6">
        <button
          @click="$router.push('/dashboard')"
          class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Ir al Dashboard
        </button>
      </div>
    </div>
  </div>
  
  <slot v-else />
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const props = defineProps({
  requiredRole: {
    type: String,
    default: null // null = solo requiere estar autenticado
  }
})

const router = useRouter()
const route = useRoute()
const { isAuthenticated, usuario, verificarToken, puedeAcceder } = useAuth()

const loading = ref(true)
const hasPermission = ref(true)

onMounted(async () => {
  try {
    // Verificar token si existe
    if (isAuthenticated.value) {
      await verificarToken()
    }
    
    // Verificar permisos si se requiere un rol específico
    if (props.requiredRole && usuario.value) {
      hasPermission.value = puedeAcceder(props.requiredRole)
    }
  } catch (error) {
    console.error('Error verificando autenticación:', error)
  } finally {
    loading.value = false
  }
})

// Observar cambios en autenticación
watch([isAuthenticated, usuario], ([newAuth, newUser]) => {
  if (newAuth && props.requiredRole && newUser) {
    hasPermission.value = puedeAcceder(props.requiredRole)
  }
})

const goToLogin = () => {
  // Guardar la ruta actual para redirigir después del login
  const redirect = route.fullPath
  router.push({
    path: '/login',
    query: redirect !== '/login' ? { redirect } : {}
  })
}
</script>