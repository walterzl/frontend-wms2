import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import './style.css'

// Importar composables globales
import { useAuth } from './composables/useAuth'

// Crear la aplicación
const app = createApp(App)

// Usar el router
app.use(router)

// Inicializar autenticación (los interceptores ya están configurados en api.js)
const { init } = useAuth()
init()

// Proporcionar composables globalmente si es necesario
app.provide('useAuth', useAuth)

// Montar la aplicación
app.mount('#app')