<template>
  <div class="modal fade" id="absenceModal" tabindex="-1">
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
            <div v-if="mode === 'justify'" class="attendance-info mb-3">
              <div class="info-card">
                <h6>Dettagli {{ formData.type === 'assenza' ? 'Assenza' : formData.type === 'ritardo' ? 'Ritardo' : 'Uscita' }}</h6>
                <p><strong>Data:</strong> {{ formatDate(formData.date) }}</p>
                <p v-if="formData.type === 'ritardo'"><strong>Ora entrata:</strong> {{ formData.entryTime }}</p>
                <p v-if="formData.type === 'uscita'"><strong>Ora uscita:</strong> {{ formData.exitTime }}</p>
                <p v-if="formData.originalReason"><strong>Motivazione originale:</strong> {{ formData.originalReason }}</p>
                <p v-if="formData.originalDetail"><strong>Dettaglio originale:</strong> {{ formData.originalDetail }}</p>
              </div>
            </div>

            <div class="mb-3">
              <label for="date" class="form-label">Data</label>
              <input
                type="date"
                id="date"
                v-model="formData.date"
                class="form-control"
                :readonly="mode === 'justify'"
                required
              />
            </div>

            <div v-if="formData.type === 'ritardo' && mode !== 'justify'" class="mb-3">
              <label for="entryTime" class="form-label">Ora di entrata</label>
              <input
                type="time"
                id="entryTime"
                v-model="formData.entryTime"
                class="form-control"
                required
              />
            </div>

            <div v-if="formData.type === 'uscita' && mode !== 'justify'" class="mb-3">
              <label for="exitTime" class="form-label">Ora di uscita</label>
              <input
                type="time"
                id="exitTime"
                v-model="formData.exitTime"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="motivation" class="form-label">
                {{ mode === 'justify' ? 'Motivazione per giustificazione' : 'Motivazione' }}
              </label>
              <select
                id="motivation"
                v-model="formData.reason"
                class="form-control"
                required
              >
                <option value="">Seleziona una motivazione</option>
                <option value="salute">Salute</option>
                <option value="familiare">Motivi familiari</option>
                <option value="sport">Attività sportiva</option>
                <option value="trasporti">Problemi di trasporto</option>
                <option value="altro">Altro</option>
              </select>
            </div>

            <div class="mb-3">
              <label for="detail" class="form-label">
                {{ mode === 'justify' ? 'Dettaglio giustificazione' : 'Dettaglio' }}
              </label>
              <textarea
                id="detail"
                v-model="formData.detail"
                class="form-control"
                rows="3"
                :placeholder="mode === 'justify' ? 'Descrivi la giustificazione...' : 'Descrivi brevemente la motivazione...'"
                required
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="hideModal">
                Annulla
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
      originalReason: '',
      originalDetail: '',
      justified: false,
      documentation: null
    })
  }
});

const emit = defineEmits(['submit', 'close']);

let modalInstance = null;
const mode = ref('add'); // 'add', 'justify'

const formData = reactive({
  id: null,
  type: '',
  date: '',
  entryTime: '',
  exitTime: '',
  reason: '',
  detail: '',
  originalReason: '',
  originalDetail: '',
  justified: false,
  documentation: null
});

onMounted(() => {
  const modalElement = document.querySelector("#absenceModal");
  modalInstance = new Modal(modalElement);
});

watch(() => props.initialData, (newData) => {
  Object.assign(formData, newData);
}, { deep: true });

const getModalTitle = () => {
  if (mode.value === 'justify') {
    return `Giustifica ${formData.type === 'assenza' ? 'Assenza' : formData.type === 'ritardo' ? 'Ritardo' : 'Uscita'}`;
  }
  
  switch (formData.type) {
    case 'assenza':
      return 'Nuova Assenza';
    case 'ritardo':
      return 'Nuovo Ritardo';
    case 'uscita':
      return 'Nuova Uscita Anticipata';
    default:
      return 'Nuovo Evento';
  }
};

const getSubmitButtonText = () => {
  switch (mode.value) {
    case 'justify':
      return 'Giustifica';
    default:
      return 'Salva';
  }
};

const showModal = (type = 'assenza', modalMode = 'add', data = null) => {
  mode.value = modalMode;
  
  if (modalMode === 'add') {
    // Reset form for new entry
    formData.id = null;
    formData.type = type;
    formData.date = new Date().toISOString().split('T')[0]; // Set today as default
    formData.entryTime = '';
    formData.exitTime = '';
    formData.reason = '';
    formData.detail = '';
    formData.originalReason = '';
    formData.originalDetail = '';
    formData.justified = false;
    formData.documentation = null;
  } else if (data) {
    // Load existing data for edit/justify
    Object.assign(formData, {
      id: data.id,
      type: data.type,
      date: data.date,
      entryTime: data.entryTime || '',
      exitTime: data.exitTime || '',
      reason: data.motivation || '',
      detail: data.detail || '',
      justified: data.justified || false,
      documentation: data.documentation || null
    });
    
    if (modalMode === 'justify') {
      // Store original data and reset reason/detail for justification
      formData.originalReason = data.motivation || '';
      formData.originalDetail = data.detail || '';
      formData.reason = '';
      formData.detail = '';
    }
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
    mode: mode.value
  };
  console.log('Submitting data:', submitData);
  emit('submit', submitData);
  hideModal();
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

.attendance-info {
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  border-left: 4px solid #2a2f66;
}

.info-card h6 {
  color: #2a2f66;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.info-card p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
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

.form-control[readonly] {
  background-color: #f8f9fa;
  opacity: 0.8;
}

.form-text {
  font-size: 0.8rem;
  color: #6c757d;
  margin-top: 0.25rem;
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
</style>