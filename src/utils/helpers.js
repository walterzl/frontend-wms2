/**
 * Utilidades comunes para formateo y validaciones
 */

// Formateo de fechas
export const formatDate = (date, options = {}) => {
  if (!date) return '-'
  
  const dateObj = date instanceof Date ? date : new Date(date)
  
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }
  
  return dateObj.toLocaleDateString('es-ES', { ...defaultOptions, ...options })
}

export const formatDateTime = (date, options = {}) => {
  if (!date) return '-'
  
  const dateObj = date instanceof Date ? date : new Date(date)
  
  const defaultOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  return dateObj.toLocaleString('es-ES', { ...defaultOptions, ...options })
}

// Formateo de números
export const formatNumber = (value, decimals = 2) => {
  if (value === null || value === undefined || isNaN(value)) return '-'
  
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value)
}

export const formatCurrency = (value, currency = 'EUR') => {
  if (value === null || value === undefined || isNaN(value)) return '-'
  
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency
  }).format(value)
}

export const formatPercentage = (value, decimals = 1) => {
  if (value === null || value === undefined || isNaN(value)) return '-'
  
  return new Intl.NumberFormat('es-ES', {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value / 100)
}

// Validaciones
export const validators = {
  required: (value, message = 'Este campo es requerido') => {
    return value && value.toString().trim() !== '' ? true : message
  },
  
  email: (value, message = 'Email no válido') => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return !value || emailRegex.test(value) ? true : message
  },
  
  minLength: (min, message = null) => (value) => {
    const msg = message || `Debe tener al menos ${min} caracteres`
    return !value || value.length >= min ? true : msg
  },
  
  maxLength: (max, message = null) => (value) => {
    const msg = message || `No debe exceder ${max} caracteres`
    return !value || value.length <= max ? true : msg
  },
  
  numeric: (value, message = 'Debe ser un número válido') => {
    return !value || !isNaN(value) ? true : message
  },
  
  positive: (value, message = 'Debe ser un número positivo') => {
    return !value || (parseFloat(value) > 0) ? true : message
  },
  
  min: (min, message = null) => (value) => {
    const msg = message || `El valor mínimo es ${min}`
    return !value || parseFloat(value) >= min ? true : msg
  },
  
  max: (max, message = null) => (value) => {
    const msg = message || `El valor máximo es ${max}`
    return !value || parseFloat(value) <= max ? true : msg
  },
  
  date: (value, message = 'Fecha no válida') => {
    if (!value) return true
    const date = new Date(value)
    return !isNaN(date.getTime()) ? true : message
  },
  
  futureDate: (value, message = 'La fecha debe ser futura') => {
    if (!value) return true
    const date = new Date(value)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return date > today ? true : message
  }
}

// Utilidades de string
export const capitalize = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export const truncate = (str, length = 50, suffix = '...') => {
  if (!str || str.length <= length) return str
  return str.substring(0, length) + suffix
}

export const slugify = (str) => {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remover acentos
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

// Utilidades de array
export const groupBy = (array, key) => {
  return array.reduce((groups, item) => {
    const groupKey = typeof key === 'function' ? key(item) : item[key]
    if (!groups[groupKey]) {
      groups[groupKey] = []
    }
    groups[groupKey].push(item)
    return groups
  }, {})
}

export const sortBy = (array, key, direction = 'asc') => {
  return [...array].sort((a, b) => {
    const aVal = typeof key === 'function' ? key(a) : a[key]
    const bVal = typeof key === 'function' ? key(b) : b[key]
    
    if (aVal < bVal) return direction === 'asc' ? -1 : 1
    if (aVal > bVal) return direction === 'asc' ? 1 : -1
    return 0
  })
}

export const unique = (array, key = null) => {
  if (!key) return [...new Set(array)]
  
  const seen = new Set()
  return array.filter(item => {
    const keyValue = typeof key === 'function' ? key(item) : item[key]
    if (seen.has(keyValue)) return false
    seen.add(keyValue)
    return true
  })
}

// Utilidades de objeto
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj
  if (obj instanceof Date) return new Date(obj)
  if (obj instanceof Array) return obj.map(item => deepClone(item))
  
  const cloned = {}
  for (let key in obj) {
    if (obj.hasOwnProperty(key)) {
      cloned[key] = deepClone(obj[key])
    }
  }
  return cloned
}

export const getNestedValue = (obj, path) => {
  return path.split('.').reduce((current, key) => current?.[key], obj)
}

export const setNestedValue = (obj, path, value) => {
  const keys = path.split('.')
  const lastKey = keys.pop()
  const target = keys.reduce((current, key) => {
    if (!current[key]) current[key] = {}
    return current[key]
  }, obj)
  target[lastKey] = value
}

// Utilidades de archivo
export const downloadFile = (data, filename, type = 'application/octet-stream') => {
  const file = new Blob([data], { type })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export const readFileAsText = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = (e) => reject(e)
    reader.readAsText(file)
  })
}

export const readFileAsDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.onerror = (e) => reject(e)
    reader.readAsDataURL(file)
  })
}

// Utilidades de URL
export const buildQueryString = (params) => {
  const query = new URLSearchParams()
  
  Object.keys(params).forEach(key => {
    const value = params[key]
    if (value !== null && value !== undefined && value !== '') {
      query.append(key, value.toString())
    }
  })
  
  return query.toString()
}

export const parseQueryString = (search = window.location.search) => {
  const params = new URLSearchParams(search)
  const result = {}
  
  for (const [key, value] of params) {
    result[key] = value
  }
  
  return result
}

// Utilidades de estado
export const debounce = (func, wait, immediate = false) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      timeout = null
      if (!immediate) func(...args)
    }
    const callNow = immediate && !timeout
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    if (callNow) func(...args)
  }
}

export const throttle = (func, limit) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Utilidades de localStorage
export const storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch (error) {
      console.warn(`Error reading from localStorage:`, error)
      return defaultValue
    }
  },
  
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (error) {
      console.warn(`Error writing to localStorage:`, error)
      return false
    }
  },
  
  remove(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.warn(`Error removing from localStorage:`, error)
      return false
    }
  },
  
  clear() {
    try {
      localStorage.clear()
      return true
    } catch (error) {
      console.warn(`Error clearing localStorage:`, error)
      return false
    }
  }
}

// Utilidades de notificación
export const showToast = (message, type = 'info', duration = 5000) => {
  // Esta función puede integrarse con una librería de notificaciones
  // Por ahora usa alert como fallback
  console.log(`[${type.toUpperCase()}] ${message}`)
  
  // Crear elemento de notificación simple
  const toast = document.createElement('div')
  toast.className = `fixed top-4 right-4 px-4 py-2 rounded-md shadow-lg z-50 text-white ${
    type === 'error' ? 'bg-red-600' : 
    type === 'success' ? 'bg-green-600' : 
    type === 'warning' ? 'bg-yellow-600' : 
    'bg-blue-600'
  }`
  toast.textContent = message
  
  document.body.appendChild(toast)
  
  setTimeout(() => {
    if (document.body.contains(toast)) {
      document.body.removeChild(toast)
    }
  }, duration)
}

// Constantes comunes
export const ESTADOS = {
  ACTIVO: 'activo',
  INACTIVO: 'inactivo',
  PENDIENTE: 'pendiente',
  PROCESANDO: 'procesando',
  COMPLETADO: 'completado',
  CANCELADO: 'cancelado',
  ERROR: 'error'
}

export const ROLES = {
  ADMIN: 'admin',
  USUARIO: 'usuario',
  OPERADOR: 'operador',
  SUPERVISOR: 'supervisor'
}

export const UNIDADES_MEDIDA = {
  KG: 'Kilogramos',
  G: 'Gramos',
  L: 'Litros',
  ML: 'Mililitros',
  UNIDAD: 'Unidades',
  CAJA: 'Cajas',
  PALLET: 'Pallets'
}