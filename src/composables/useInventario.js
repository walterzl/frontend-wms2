import { useCrud } from './useCrud'
import api from '@/utils/api'

/**
 * Composable específico para el manejo de inventario
 */
export function useInventario() {
  const crud = useCrud('/api/inventario', {
    defaultSortBy: 'fechaCreacion',
    defaultSortOrder: 'desc',
    pageSize: 20,
    transformItem: (item) => ({
      ...item,
      fechaCreacion: item.fechaCreacion ? new Date(item.fechaCreacion) : null,
      fechaActualizacion: item.fechaActualizacion ? new Date(item.fechaActualizacion) : null,
      fechaVencimiento: item.fechaVencimiento ? new Date(item.fechaVencimiento) : null
    }),
    validateItem: (item) => {
      if (!item.materialId) return false
      if (!item.ubicacionId) return false
      if (!item.cantidad || item.cantidad <= 0) return false
      return true
    }
  })

  // Campos específicos para formularios
  const formFields = [
    {
      name: 'materialId',
      label: 'Material',
      type: 'select',
      required: true,
      placeholder: 'Seleccione el material',
      options: [], // Se cargará dinámicamente
      validate: (value) => {
        if (!value) return 'El material es requerido'
        return true
      }
    },
    {
      name: 'ubicacionId',
      label: 'Ubicación',
      type: 'select',
      required: true,
      placeholder: 'Seleccione la ubicación',
      options: [], // Se cargará dinámicamente
      validate: (value) => {
        if (!value) return 'La ubicación es requerida'
        return true
      }
    },
    {
      name: 'lote',
      label: 'Lote',
      type: 'text',
      required: true,
      placeholder: 'Ingrese el número de lote',
      validate: (value) => {
        if (!value || value.trim() === '') return 'El lote es requerido'
        if (value.length < 3) return 'El lote debe tener al menos 3 caracteres'
        return true
      }
    },
    {
      name: 'cantidad',
      label: 'Cantidad',
      type: 'number',
      required: true,
      placeholder: '0',
      min: 0.01,
      step: 0.01,
      validate: (value) => {
        if (!value || value <= 0) return 'La cantidad debe ser mayor a 0'
        return true
      }
    },
    {
      name: 'fechaVencimiento',
      label: 'Fecha de Vencimiento',
      type: 'date',
      required: false,
      validate: (value) => {
        if (value) {
          const fechaVenc = new Date(value)
          const hoy = new Date()
          if (fechaVenc <= hoy) return 'La fecha de vencimiento debe ser futura'
        }
        return true
      }
    },
    {
      name: 'temperatura',
      label: 'Temperatura (°C)',
      type: 'number',
      required: false,
      placeholder: '0.0',
      step: 0.1,
      validate: (value) => {
        if (value && (value < -50 || value > 50)) {
          return 'La temperatura debe estar entre -50°C y 50°C'
        }
        return true
      }
    },
    {
      name: 'humedad',
      label: 'Humedad (%)',
      type: 'number',
      required: false,
      placeholder: '0',
      min: 0,
      max: 100,
      step: 1,
      validate: (value) => {
        if (value && (value < 0 || value > 100)) {
          return 'La humedad debe estar entre 0% y 100%'
        }
        return true
      }
    },
    {
      name: 'observaciones',
      label: 'Observaciones',
      type: 'textarea',
      required: false,
      placeholder: 'Observaciones adicionales',
      fullWidth: true,
      rows: 3,
      validate: (value) => {
        if (value && value.length > 500) return 'Las observaciones no deben exceder 500 caracteres'
        return true
      }
    },
    {
      name: 'activo',
      label: 'Activo',
      type: 'checkbox',
      default: true
    }
  ]

  // Columnas para la tabla
  const tableColumns = [
    { key: 'material.nombre', label: 'Material', type: 'text' },
    { key: 'material.codigo', label: 'Código', type: 'text' },
    { key: 'ubicacion.nombre', label: 'Ubicación', type: 'text' },
    { key: 'lote', label: 'Lote', type: 'text' },
    { key: 'cantidad', label: 'Cantidad', type: 'number' },
    { key: 'material.unidadMedida', label: 'Unidad', type: 'text' },
    { key: 'fechaVencimiento', label: 'Vencimiento', type: 'date' },
    { key: 'estado', label: 'Estado', type: 'status' },
    { key: 'fechaCreacion', label: 'Creado', type: 'date' }
  ]

  // Filtros específicos
  const filterOptions = [
    {
      name: 'materialId',
      label: 'Material',
      type: 'select',
      options: [{ value: '', label: 'Todos los materiales' }] // Se cargará dinámicamente
    },
    {
      name: 'ubicacionId',
      label: 'Ubicación',
      type: 'select',
      options: [{ value: '', label: 'Todas las ubicaciones' }] // Se cargará dinámicamente
    },
    {
      name: 'estado',
      label: 'Estado',
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: 'disponible', label: 'Disponible' },
        { value: 'reservado', label: 'Reservado' },
        { value: 'vencido', label: 'Vencido' },
        { value: 'cuarentena', label: 'En Cuarentena' }
      ]
    },
    {
      name: 'proximoVencer',
      label: 'Próximo a vencer',
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: '7', label: 'Próximos 7 días' },
        { value: '15', label: 'Próximos 15 días' },
        { value: '30', label: 'Próximos 30 días' }
      ]
    },
    {
      name: 'activo',
      label: 'Activo',
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: 'true', label: 'Activos' },
        { value: 'false', label: 'Inactivos' }
      ]
    }
  ]

  // Métodos específicos para inventario
  const cargarMateriales = async () => {
    try {
      const response = await api.get('/materiales', { params: { activo: true } })

      if (response.data.success) {
        const materialesOptions = response.data.data.map(material => ({
          value: material.id,
          label: `${material.codigo} - ${material.nombre}`
        }))

        // Actualizar opciones en formFields
        const materialField = formFields.find(f => f.name === 'materialId')
        if (materialField) {
          materialField.options = materialesOptions
        }

        // Actualizar filtros
        const materialFilter = filterOptions.find(f => f.name === 'materialId')
        if (materialFilter) {
          materialFilter.options = [
            { value: '', label: 'Todos los materiales' },
            ...materialesOptions
          ]
        }

        return materialesOptions
      }
    } catch (error) {
      console.error('Error cargando materiales:', error)
    }
    return []
  }

  const cargarUbicaciones = async () => {
    try {
      const response = await api.get('/ubicaciones', { params: { activo: true } })

      if (response.data.success) {
        const ubicacionesOptions = response.data.data.map(ubicacion => ({
          value: ubicacion.id,
          label: `${ubicacion.codigo} - ${ubicacion.nombre}`
        }))

        // Actualizar opciones en formFields
        const ubicacionField = formFields.find(f => f.name === 'ubicacionId')
        if (ubicacionField) {
          ubicacionField.options = ubicacionesOptions
        }

        // Actualizar filtros
        const ubicacionFilter = filterOptions.find(f => f.name === 'ubicacionId')
        if (ubicacionFilter) {
          ubicacionFilter.options = [
            { value: '', label: 'Todas las ubicaciones' },
            ...ubicacionesOptions
          ]
        }

        return ubicacionesOptions
      }
    } catch (error) {
      console.error('Error cargando ubicaciones:', error)
    }
    return []
  }

  // Método para obtener alertas de inventario
  const obtenerAlertas = async () => {
    try {
      const response = await api.get('/inventario/alertas')

      if (response.data.success) {
        return response.data.data
      }
    } catch (error) {
      console.error('Error obteniendo alertas:', error)
    }
    return {
      stockBajo: 0,
      proximosVencer: 0,
      vencidos: 0,
      items: []
    }
  }

  // Método para exportar inventario
  const exportarInventario = async (filtros = {}) => {
    try {
      const response = await api.get('/inventario/export', {
        params: filtros,
        responseType: 'blob'
      })

      const blob = response.data
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `inventario_${new Date().toISOString().split('T')[0]}.xlsx`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      return true
    } catch (error) {
      console.error('Error exportando inventario:', error)
    }
    return false
  }

  return {
    ...crud,
    formFields,
    tableColumns,
    filterOptions,
    cargarMateriales,
    cargarUbicaciones,
    obtenerAlertas,
    exportarInventario
  }
}