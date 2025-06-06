<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min";
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

const props = defineProps({
  grade: {
    type: Object,
    default: () => ({
      subject: '',
      value: 0,
      professor: '',
      date: '',
      description: '',
      studentId: null,
      id: null
    })
  }
});

const emit = defineEmits(['submit', 'close', 'delete', 'edit']);

const subjects = ref([]);
const isEditMode = ref(false);

let modalInstance = null;

const formData = reactive({
  subject: '',
  value: 0,
  date: '',
  description: ''
});

onMounted(async () => {
  const modalElement = document.querySelector("#gradeAddModal");
  modalInstance = new Modal(modalElement);
  
  await fetchSubjects();
});

const fetchSubjects = async () => {
  try {
    const response = await axios.get(`http://localhost:8080/api/subjects/teacher/${authStore.id}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    subjects.value = response.data;
  } catch (error) {
    console.error('Error fetching subjects:', error);
  }
};

watch(() => props.grade, (newGrade) => {
  if (newGrade.studentId) {
    isEditMode.value = false;
    formData.subject = newGrade.subject;
    formData.value = newGrade.value;
    formData.date = newGrade.date;
    formData.description = newGrade.description;
  } else if (newGrade.id) {
    isEditMode.value = false;
  }
}, { deep: true });

const showModal = () => {
  modalInstance?.show();
};

const hideModal = () => {
  modalInstance?.hide();
  emit('close');
};

const enableEditMode = () => {
  isEditMode.value = true;
  formData.subject = props.grade.subject;
  formData.value = props.grade.value;
  formData.date = props.grade.date;
  formData.description = props.grade.description;
};

const cancelEdit = () => {
  isEditMode.value = false;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT');
};

const handleSubmit = () => {
  const submitData = {
    ...formData,
    studentId: props.grade.studentId,
    professor: props.grade.professor
  };
  console.log('Submitting grade:', submitData);
  emit('submit', submitData);
  hideModal();
};

const handleEdit = () => {
  const editData = {
    ...formData,
    id: props.grade.id,
    studentId: props.grade.studentId,
    professor: props.grade.professor
  };
  console.log('Editing grade:', editData);
  emit('edit', editData);
  isEditMode.value = false;
  hideModal();
};

const handleDelete = () => {
  if (confirm('Sei sicuro di voler eliminare questo voto?')) {
    emit('delete', props.grade.id);
    hideModal();
  }
};

defineExpose({
  showModal,
  hideModal
});
</script>

<template>
  <div class="modal fade" id="gradeAddModal" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content border-0">
        <div class="modal-header">
          <h5 class="modal-title">
            {{ grade.studentId ? 'Aggiungi Voto' : 'Dettagli Voto' }}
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
          <form @submit.prevent="handleSubmit" v-if="grade.studentId">
            <div class="mb-3">
              <label for="subject" class="form-label">Materia</label>
              <select
                id="subject"
                v-model="formData.subject"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona una materia</option>
                <option v-for="subject in subjects" :key="subject.id" :value="subject.name">
                  {{ subject.name }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="value" class="form-label">Voto</label>
              <input
                type="number"
                id="value"
                v-model="formData.value"
                class="form-control"
                min="1"
                max="10"
                step="0.25"
                required
              />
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

            <div class="mb-3">
              <label for="description" class="form-label">Descrizione</label>
              <textarea
                id="description"
                v-model="formData.description"
                class="form-control"
                rows="3"
                placeholder="Descrivi il tipo di valutazione..."
              ></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="hideModal">
                Annulla
              </button>
              <button type="submit" class="btn btn-primary">
                Salva Voto
              </button>
            </div>
          </form>

          <!-- Edit mode for existing grades -->
          <form @submit.prevent="handleEdit" v-else-if="isEditMode">
            <div class="mb-3">
              <label for="editSubject" class="form-label">Materia</label>
              <select
                id="editSubject"
                v-model="formData.subject"
                class="form-control"
                required
              >
                <option value="" disabled>Seleziona una materia</option>
                <option v-for="subject in subjects" :key="subject.id" :value="subject.name">
                  {{ subject.name }}
                </option>
              </select>
            </div>

            <div class="mb-3">
              <label for="editValue" class="form-label">Voto</label>
              <input
                type="number"
                id="editValue"
                v-model="formData.value"
                class="form-control"
                min="1"
                max="10"
                step="0.25"
                required
              />
            </div>

            <div class="mb-3">
              <label for="editDate" class="form-label">Data</label>
              <input
                type="date"
                id="editDate"
                v-model="formData.date"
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
                placeholder="Descrivi il tipo di valutazione..."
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

          <!-- View mode for existing grades -->
          <div v-else>
            <div class="mb-3">
              <div class="modal-grade">{{ grade.value }}</div>
            </div>
            <div class="modal-date">
              <div>Dato il {{ formatDate(grade.date) }}</div>
              <div>da {{ grade.professor }}</div>
            </div>
            <div class="mb-3">
              <label class="form-label">Materia</label>
              <div class="form-value">{{ grade.subject }}</div>
            </div>
            <div class="mb-3">
              <label class="form-label">Descrizione</label>
              <textarea disabled class="modal-description">{{ grade.description }}</textarea>
            </div>
            
            <div class="modal-actions">
              <button type="button" class="btn btn-secondary" @click="hideModal">
                Chiudi
              </button>
              <button type="button" class="btn btn-primary" @click="enableEditMode">
                Modifica
              </button>
              <button type="button" class="btn btn-danger" @click="handleDelete">
                Elimina
              </button>
            </div>
          </div>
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