import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

// Vistas principales
import LoginView from '@/views/auth/LoginView.vue'

// Vistas de módulos principales
const MaterialesView = () => import('@/views/materiales/MaterialesView.vue')
const MaterialDetail = () => import('@/views/materiales/MaterialDetail.vue')

const ProveedoresView = () => import('@/views/proveedores/ProveedoresView.vue')
const ProveedorDetail = () => import('@/views/proveedores/ProveedorDetail.vue')

const TemporadasView = () => import('@/views/temporadas/TemporadasView.vue')
const TemporadaDetail = () => import('@/views/temporadas/TemporadaDetail.vue')

const TipoMovimientosView = () => import('@/views/tipo-movimientos/TipoMovimientosView.vue')
const TipoMovimientoDetail = () => import('@/views/tipo-movimientos/TipoMovimientoDetail.vue')

const UbicacionesView = () => import('@/views/ubicaciones/UbicacionesView.vue')
const UbicacionDetail = () => import('@/views/ubicaciones/UbicacionDetail.vue')

const UsuariosView = () => import('@/views/usuarios/UsuariosView.vue')
const UsuarioDetail = () => import('@/views/usuarios/UsuarioDetail.vue')

// TODO: Descomentar cuando se creen las vistas
// const InventarioView = () => import('@/views/inventario/InventarioView.vue')
// const OperacionesFrioDespachoView = () => import('@/views/operacionesFrioDespacho/OperacionesFrioDespachoView.vue')
// const RecepcionesLotesView = () => import('@/views/recepcionesLotes/RecepcionesLotesView.vue')
// const StockUbicacionesView = () => import('@/views/stockUbicaciones/StockUbicacionesView.vue')
// const TarjasView = () => import('@/views/tarjas/TarjasView.vue')
// const TrazabilidadMaterialesView = () => import('@/views/trazabilidadMateriales/TrazabilidadMaterialesView.vue')

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: {
      requiresAuth: false,
      title: 'Iniciar Sesión'
    }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: {
      requiresAuth: true,
      title: 'Panel de Control',
      permissions: []
    }
  },
  // Rutas de materiales
  {
    path: '/materiales',
    name: 'Materiales',
    component: MaterialesView,
    meta: {
      requiresAuth: true,
      title: 'Gestión de Materiales',
      permissions: ['view_materiales']
    }
  },
  {
    path: '/materiales/:id',
    name: 'MaterialDetail',
    component: MaterialDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle del Material',
      permissions: ['view_materiales']
    }
  },
  // Rutas de proveedores
  {
    path: '/proveedores',
    name: 'Proveedores',
    component: ProveedoresView,
    meta: {
      requiresAuth: true,
      title: 'Gestión de Proveedores',
      permissions: ['view_proveedores']
    }
  },
  {
    path: '/proveedores/:id',
    name: 'ProveedorDetail',
    component: ProveedorDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle del Proveedor',
      permissions: ['view_proveedores']
    }
  },
  // Rutas de temporadas
  {
    path: '/temporadas',
    name: 'Temporadas',
    component: TemporadasView,
    meta: {
      requiresAuth: true,
      title: 'Gestión de Temporadas',
      permissions: ['view_temporadas']
    }
  },
  {
    path: '/temporadas/:id',
    name: 'TemporadaDetail',
    component: TemporadaDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle de la Temporada',
      permissions: ['view_temporadas']
    }
  },
  // Rutas de tipos de movimientos
  {
    path: '/tipo-movimientos',
    name: 'TipoMovimientos',
    component: TipoMovimientosView,
    meta: {
      requiresAuth: true,
      title: 'Tipos de Movimientos',
      permissions: ['view_tipo_movimientos']
    }
  },
  {
    path: '/tipo-movimientos/:id',
    name: 'TipoMovimientoDetail',
    component: TipoMovimientoDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle del Tipo de Movimiento',
      permissions: ['view_tipo_movimientos']
    }
  },
  // Rutas de ubicaciones
  {
    path: '/ubicaciones',
    name: 'Ubicaciones',
    component: UbicacionesView,
    meta: {
      requiresAuth: true,
      title: 'Gestión de Ubicaciones',
      permissions: ['view_ubicaciones']
    }
  },
  {
    path: '/ubicaciones/:id',
    name: 'UbicacionDetail',
    component: UbicacionDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle de la Ubicación',
      permissions: ['view_ubicaciones']
    }
  },
  // Rutas de usuarios
  {
    path: '/usuarios',
    name: 'Usuarios',
    component: UsuariosView,
    meta: {
      requiresAuth: true,
      title: 'Gestión de Usuarios',
      permissions: ['view_usuarios'],
      roles: ['admin', 'supervisor']
    }
  },
  {
    path: '/usuarios/:id',
    name: 'UsuarioDetail',
    component: UsuarioDetail,
    meta: {
      requiresAuth: true,
      title: 'Detalle del Usuario',
      permissions: ['view_usuarios'],
      roles: ['admin', 'supervisor']
    }
  },
  // Páginas de error
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/errors/403View.vue'),
    meta: {
      requiresAuth: false,
      title: 'Acceso Denegado'
    }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/errors/404View.vue'),
    meta: {
      requiresAuth: false,
      title: 'Página No Encontrada'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})

// Guards de navegación
router.beforeEach(async (to, from, next) => {
  const { isAuthenticated, usuario, verificarToken, puedeAcceder } = useAuth()

  // Establecer título de la página
  document.title = to.meta.title ? `${to.meta.title} - Sistema WMS` : 'Sistema WMS'

  // Si la ruta no requiere autenticación, permitir acceso
  if (!to.meta.requiresAuth) {
    // Si ya está autenticado y va al login, redirigir al dashboard
    if (to.name === 'Login' && isAuthenticated.value) {
      next('/dashboard')
      return
    }
    next()
    return
  }

  // Verificar token si no está autenticado pero hay token guardado
  if (!isAuthenticated.value && localStorage.getItem('auth_token')) {
    const tokenValid = await verificarToken()
    if (!tokenValid) {
      next('/login')
      return
    }
  }

  // Si no está autenticado, redirigir al login
  if (!isAuthenticated.value) {
    next('/login')
    return
  }

  // Verificar permisos por roles si la ruta los requiere
  if (to.meta.roles && to.meta.roles.length > 0) {
    const hasRole = to.meta.roles.includes(usuario.value?.rol)
    if (!hasRole) {
      next('/403')
      return
    }
  }

  // Verificar permisos específicos si la ruta los requiere
  if (to.meta.permissions && to.meta.permissions.length > 0) {
    const hasPermission = to.meta.permissions.some(permission => {
      // Si es admin, tiene todos los permisos
      if (usuario.value?.rol === 'admin') return true
      
      // Verificar usando la función puedeAcceder para roles jerárquicos
      if (permission === 'view_usuarios' || permission === 'view_temporadas' || permission === 'view_tipo_movimientos') {
        return puedeAcceder('supervisor')
      }
      
      // Para otros permisos, verificar permisos específicos si existen
      return usuario.value?.permisos?.includes(permission) || puedeAcceder('operador')
    })

    if (!hasPermission) {
      next('/403')
      return
    }
  }

  next()
})

// Manejo de errores de navegación
router.onError((error) => {
  console.error('Error de navegación:', error)
  
  // Si es un error de carga de chunk (lazy loading), recargar la página
  if (error.message.includes('Loading chunk') || error.message.includes('Loading CSS chunk')) {
    window.location.reload()
  }
})

export default router