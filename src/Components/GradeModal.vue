<template>
  <div class="modal fade" id="gradeModal" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content border-0">
        <div class="modal-header">
          <h5 class="modal-title">
            Voto di {{ grade.subject }}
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
          <div class="mb-3">
            <div class="modal-grade">{{ grade.value }}</div>
          </div>
          <div class="modal-date">
             <div>Dato il {{ grade.date }}</div>
             <div>da {{ grade.professor }}</div>
          </div>
          <textarea disabled class="modal-description">{{ grade.description }}</textarea>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Modal } from "bootstrap/dist/js/bootstrap.bundle.min";

const props = defineProps({
  grade: {
    type: Object,
    default: () => ({
      subject: '',
      value: 0,
      professor: '',
      date: '',
      description: ''
    })
  }
});

const emit = defineEmits(['hide']);

let modalInstance = null;

onMounted(() => {
  const modalElement = document.querySelector("#gradeModal");
  modalInstance = new Modal(modalElement);
});

const showModal = () => {
  modalInstance?.show();
};

const hideModal = () => {
  modalInstance?.hide();
  emit('hide');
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

.modal-grade {
  font-size: 3rem;
  font-weight: 600;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
}

.modal-date {
  font-size: 1.2rem;
  font-weight: 50;
  color: #2a2f66;
  text-align: center;
  margin-bottom: 1rem;
}

.modal-description {
  width: 100%;
  height: 200px;
  border-radius: 0.5rem;
  padding: 10px;
  font-size: 1.2rem;
  color: #2a2f66;
  border: 1px solid #2a2f66;
  background-color: #FAFAFF;
}
</style>