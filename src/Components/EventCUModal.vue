<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min";
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const props = defineProps({
  event: {
    type: Object,
    default: () => ({
      id: null,
      teacherId: null,
      classroomId: null,
      type: '',
      startDate: '',
      finishDate: '',
      description: '',
      isNew: false
    })
  }
});

const emit = defineEmits(['submit', 'close', 'delete', 'edit']);

const eventTypes = ref(['Event', 'Exam', 'Assignment', 'Meeting', 'Other']);
const classrooms = ref([]);
const isEditMode = ref(false);

let modalInstance = null;

const formData = reactive({
  type: '',
  classroomId: '',
  startDate: '',
  finishDate: '',
  description: ''
});

onMounted(async () => {
  const modalElement = document.querySelector("#eventModal");
  modalInstance = new Modal(modalElement);
  
  try {
    const response = await axios.get(`http://localhost:8080/api/classroom/t/${authStore.id}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    classrooms.value = response.data;
  } catch (error) {
    console.error('Error fetching classrooms:', error);
  }
  
});

watch(() => props.event, (newEvent) => {
  if (newEvent.isNew) {
    isEditMode.value = false;
    formData.type = newEvent.type || '';
    formData.classroomId = newEvent.classroomId || '';
    formData.startDate = newEvent.startDate || '';
    formData.finishDate = newEvent.finishDate || '';
    formData.description = newEvent.description || '';
  } else if (newEvent.id) {
    enableEditMode();
  }
}, { deep: true });

const showModal = () => {
  if ( props.event.id != null ){
    enableEditMode();
  }
  modalInstance?.show();
};

const hideModal = () => {
  modalInstance?.hide();
  emit('close');
};

const enableEditMode = () => {
  isEditMode.value = true;
  formData.type = props.event.type;
  formData.classroomId = props.event.classroomId;
  formData.startDate = props.event.startDate;
  formData.finishDate = props.event.finishDate;
  formData.description = props.event.description;
};

const cancelEdit = () => {
  isEditMode.value = false;
};

const formatDateTimeLocal = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toISOString().slice(0, 16);
};

const handleSubmit = () => {
  const submitData = {
    ...formData,
    teacherId: authStore.id
  };
  console.log('Submitting event:', submitData);
  emit('submit', submitData);
  hideModal();
};

const handleEdit = () => {
  const editData = {
    ...formData,
    id: props.event.id,
    teacherId: authStore.id
  };
  console.log('Editing event:', editData);
  emit('edit', editData);
  isEditMode.value = false;
  hideModal();
};

defineExpose({
  showModal,
  hideModal
});
</script>

<template>
  <div class="modal fade" id="eventModal" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content border-0">
        <div class="modal-header">
          <h5 class="modal-title">
            {{ event.isNew ? 'Aggiungi Evento' : 'Dettagli Evento' }}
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
          <form @submit.prevent="handleSubmit" v-if="event.isNew">
            <div class="mb-3">
              <label for="type" class="form-label">Tipo Evento</label>
              <select
                id="type"
                v-model="formData.type"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona un tipo</option>
                <option v-for="type in eventTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="classroom" class="form-label">Classe</label>
              <select
                id="classroom"
                v-model="formData.classroomId"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona una classe</option>
                <option v-for="classroom in classrooms" :key="classroom.id" :value="classroom.id">
                  {{ classroom.name }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="startDate" class="form-label">Data e Ora Inizio</label>
              <input
                type="datetime-local"
                id="startDate"
                v-model="formData.startDate"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="finishDate" class="form-label">Data e Ora Fine</label>
              <input
                type="datetime-local"
                id="finishDate"
                v-model="formData.finishDate"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="description" class="form-label">Descrizione</label>
              <textarea
                id="description"
                v-model="formData.description"
                class="form-control"
                rows="3"
                placeholder="Descrivi l'evento..."
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="hideModal">
                Annulla
              </button>
              <button type="submit" class="btn btn-primary">
                Salva Evento
              </button>
            </div>
          </form>

          <form @submit.prevent="handleEdit" v-else-if="isEditMode">
            <div class="mb-3">
              <label for="editType" class="form-label">Tipo Evento</label>
              <select
                id="editType"
                v-model="formData.type"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona un tipo</option>
                <option v-for="type in eventTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="editClassroom" class="form-label">Classe</label>
              <select
                id="editClassroom"
                v-model="formData.classroomId"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona una classe</option>
                <option v-for="classroom in classrooms" :key="classroom.id" :value="classroom.id">
                  {{ classroom.name }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="editStartDate" class="form-label">Data e Ora Inizio</label>
              <input
                type="datetime-local"
                id="editStartDate"
                :value="formatDateTimeLocal(formData.startDate)"
                @input="formData.startDate = $event.target.value"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="editFinishDate" class="form-label">Data e Ora Fine</label>
              <input
                type="datetime-local"
                id="editFinishDate"
                :value="formatDateTimeLocal(formData.finishDate)"
                @input="formData.finishDate = $event.target.value"
                class="form-control"
                required
              />
            </div>

            <div class="mb-3">
              <label for="editDescription" class="form-label">Descrizione</label>
              <textarea
                id="editDescription"
                v-model="formData.description"
                class="form-control"
                rows="3"
                placeholder="Descrivi l'evento..."
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="cancelEdit">
                Annulla
              </button>
              <button type="submit" class="btn btn-primary">
                Salva Modifiche
              </button>
            </div>
          </form>

        
        </div>
      </div>
    </div>
  </div>
</template>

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

.modal-grade {
  font-size: 3rem;
  font-weight: 600;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
}

.modal-event-type {
  font-size: 2rem;
  font-weight: 600;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  border: 2px solid #2a2f66;
}

.modal-classroom {
  font-size: 1.1rem;
  font-weight: 500;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
  padding: 0.75rem;
  background-color: #e9ecef;
  border-radius: 0.5rem;
  border: 1px solid #2a2f66;
}

.modal-date {
  font-size: 1.2rem;
  font-weight: 500;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
}

.modal-description {
  width: 100%;
  height: 120px;
  border-radius: 0.5rem;
  padding: 10px;
  font-size: 1rem;
  color: #2a2f66;
  border: 1px solid #2a2f66;
  background-color: #FAFAFF;
  resize: none;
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

.form-value {
  padding: 0.75rem;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  border: 1px solid #dee2e6;
  color: #2a2f66;
  font-weight: 500;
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

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover {
  background-color: #c82333;
}
</style>