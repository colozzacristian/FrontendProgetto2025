<template>
  <div class="modal fade" id="unjustifiedModal" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content border-0">
        <div class="modal-header">
          <h5 class="modal-title">
            {{ getModalTitle() }}
          </h5>
          <button
            type="button"
            class="btn"
            data-bs-dismiss="modal"
            aria-label="Close"
            @click="hideModal"
          >
            <i class="bi bi-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="mb-3">
              <label for="type" class="form-label">Tipo</label>
              <select
                id="type"
                v-model="formData.type"
                class="form-control"
                :disabled="mode === 'edit'"
                required
              >
                <option value="">Seleziona tipo</option>
                <option value="assenza">Assenza</option>
                <option value="ritardo">Ritardo</option>
                <option value="uscita">Uscita Anticipata</option>
              </select>
            </div>

            <div class="mb-3">
              <label for="date" class="form-label">Data</label>
              <input
                type="date"
                id="date"
                v-model="formData.date"
                class="form-control"
                required
              />
            </div>

            <div v-if="formData.type === 'ritardo'" class="mb-3">
              <label for="entryTime" class="form-label">Ora di entrata</label>
              <input
                type="time"
                id="entryTime"
                v-model="formData.entryTime"
                class="form-control"
                required
              />
            </div>

            <div v-if="formData.type === 'uscita'" class="mb-3">
              <label for="exitTime" class="form-label">Ora di uscita</label>
              <input
                type="time"
                id="exitTime"
                v-model="formData.exitTime"
                class="form-control"
                required
              />
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="hideModal">
                Annulla
              </button>
              <button 
                v-if="mode === 'edit'" 
                type="button" 
                class="btn btn-danger me-2" 
                @click="handleDelete"
              >
                <i class="bi bi-trash"></i> Elimina
              </button>
              <button type="submit" class="btn btn-primary">
                {{ getSubmitButtonText() }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min";

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({
      id: null,
      type: '',
      date: '',
      entryTime: '',
      exitTime: '',
      reason: '',
      detail: '',
      justified: false
    })
  }
});

const emit = defineEmits(['submit', 'delete', 'close']);

let modalInstance = null;
const mode = ref('add');

const formData = reactive({
  id: null,
  type: '',
  date: '',
  entryTime: '',
  exitTime: '',
  reason: '',
  detail: '',
  justified: false
});

onMounted(() => {
  const modalElement = document.querySelector("#unjustifiedModal");
  modalInstance = new Modal(modalElement);
});

watch(() => props.initialData, (newData) => {
  Object.assign(formData, newData);
}, { deep: true });

const getModalTitle = () => {
  if (mode.value === 'edit') {
    return `Modifica ${formData.type === 'assenza' ? 'Assenza' : formData.type === 'ritardo' ? 'Ritardo' : 'Uscita'} Non Giustificata`;
  }
  
  if (formData.type === 'assenza') {
    return 'Nuova Assenza';
  } else if (formData.type === 'ritardo') {
    return 'Nuovo Ritardo';
  } else if (formData.type === 'uscita') {
    return 'Nuova Uscita Anticipata';
  }
  
  return 'Nuova assenza';
};

const getSubmitButtonText = () => {
  return mode.value === 'edit' ? 'Aggiorna' : 'Salva';
};

const showModal = (modalMode = 'add', data = null, presetType = null) => {
  mode.value = modalMode;
  
  if (modalMode === 'add') {
    formData.id = null;
    formData.type = presetType || '';
    formData.date = new Date().toISOString().split('T')[0]; 
    formData.entryTime = '';
    formData.exitTime = '';
    formData.reason = '';
    formData.detail = '';
    formData.justified = false;
  } else if (data) {
    Object.assign(formData, {
      id: data.id,
      type: data.type,
      date: data.date,
      entryTime: data.entryTime || '',
      exitTime: data.exitTime || '',
      reason: data.motivation || data.reason || '',
      detail: data.detail || '',
      justified: data.justified || false
    });
  }
  
  modalInstance?.show();
};

const hideModal = () => {
  modalInstance?.hide();
  emit('close');
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT');
};

const handleSubmit = () => {
  const submitData = { 
    ...formData,
    mode: mode.value,
    justified: false
  };

  emit('submit', submitData);
  hideModal();
};

const handleDelete = () => {
  if (confirm(`Sei sicuro di voler eliminare questa ${formData.type}?`)) {
    emit('delete', formData.id);
    hideModal();
  }
};

defineExpose({
  showModal,
  hideModal
});
</script>

<style scoped>
.modal-header {
  background-color: #2a2f66;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header .btn {
  display: flex;
  justify-content: center;
  align-items: center;
  color: #ffffff;
  scale: 1.5;
  border-radius: 100%;
  width: 25px;
  height: 25px;
}

.modal-header .btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.form-label {
  font-weight: 600;
  color: #2a2f66;
  margin-bottom: 0.5rem;
}

.form-control {
  border: 1px solid #2a2f66;
  border-radius: 0.5rem;
  padding: 0.75rem;
  font-size: 1rem;
}

.form-control:focus {
  border-color: #2a2f66;
  box-shadow: 0 0 0 0.2rem rgba(42, 47, 102, 0.25);
}

.form-control:disabled {
  background-color: #f8f9fa;
  opacity: 0.8;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-primary {
  background-color: #2a2f66;
  color: white;
}

.btn-primary:hover {
  background-color: #1a1f4d;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover {
  background-color: #c82333;
}

.me-2 {
  margin-right: 0.5rem;
}
</style>
