<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
      <button
        @click="openCreateModal"
        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        Crear {{ entityName }}
      </button>
    </div>

    <!-- Tabla -->
    <div class="overflow-x-auto">
      <table class="min-w-full bg-white border border-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              {{ column.label }}
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="item in items" :key="item.id">
            <td
              v-for="column in columns"
              :key="column.key"
              class="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
            >
              {{ formatValue(item[column.key], column.type) }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <button
                @click="editItem(item)"
                class="text-indigo-600 hover:text-indigo-900 mr-3"
              >
                Editar
              </button>
              <button
                @click="deleteItem(item.id)"
                class="text-red-600 hover:text-red-900"
              >
                Eliminar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal para crear/editar -->
    <div v-if="showModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
      <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div class="mt-3">
          <h3 class="text-lg font-medium text-gray-900 mb-4">
            {{ isEditing ? 'Editar' : 'Crear' }} {{ entityName }}
          </h3>

          <form @submit.prevent="saveItem">
            <div
              v-for="field in formFields"
              :key="field.key"
              class="mb-4"
            >
              <label class="block text-sm font-medium text-gray-700 mb-2">
                {{ field.label }}
              </label>
              <input
                v-if="field.type !== 'select'"
                v-model="formData[field.key]"
                :type="field.type || 'text'"
                :required="field.required"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
              <select
                v-else
                v-model="formData[field.key]"
                :required="field.required"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Seleccionar...</option>
                <option
                  v-for="option in field.options"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </option>
              </select>
            </div>

            <div class="flex justify-end space-x-3">
              <button
                type="button"
                @click="closeModal"
                class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                {{ isEditing ? 'Actualizar' : 'Crear' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue';
import api from '../utils/api';

export default {
  name: 'CrudTable',
  props: {
    title: String,
    entityName: String,
    apiEndpoint: String,
    columns: Array,
    formFields: Array
  },
  setup(props) {
    const items = ref([]);
    const showModal = ref(false);
    const isEditing = ref(false);
    const formData = reactive({});

    const loadItems = async () => {
      try {
        const response = await api.get(props.apiEndpoint);
        if (response.data.success) {
          items.value = response.data.data;
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
      }
    };

    const openCreateModal = () => {
      isEditing.value = false;
      Object.keys(formData).forEach(key => delete formData[key]);
      showModal.value = true;
    };

    const editItem = (item) => {
      isEditing.value = true;
      Object.assign(formData, item);
      showModal.value = true;
    };

    const closeModal = () => {
      showModal.value = false;
      Object.keys(formData).forEach(key => delete formData[key]);
    };

    const saveItem = async () => {
      try {
        let response;
        if (isEditing.value) {
          response = await api.put(`${props.apiEndpoint}/${formData.id}`, formData);
        } else {
          response = await api.post(props.apiEndpoint, formData);
        }

        if (response.data.success) {
          await loadItems();
          closeModal();
        }
      } catch (error) {
        console.error('Error al guardar:', error);
      }
    };

    const deleteItem = async (id) => {
      if (confirm('¿Está seguro de eliminar este registro?')) {
        try {
          const response = await api.delete(`${props.apiEndpoint}/${id}`);
          if (response.data.success) {
            await loadItems();
          }
        } catch (error) {
          console.error('Error al eliminar:', error);
        }
      }
    };

    const formatValue = (value, type) => {
      if (type === 'date' && value) {
        return new Date(value).toLocaleDateString();
      }
      if (type === 'boolean') {
        return value ? 'Sí' : 'No';
      }
      return value || '';
    };

    onMounted(() => {
      loadItems();
    });

    return {
      items,
      showModal,
      isEditing,
      formData,
      openCreateModal,
      editItem,
      closeModal,
      saveItem,
      deleteItem,
      formatValue
    };
  }
};
</script>