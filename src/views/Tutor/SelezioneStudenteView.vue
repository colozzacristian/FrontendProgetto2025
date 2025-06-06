<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import axios from 'axios';
import Card from '@/Components/Card.vue';

const authStore = useAuthStore();
const router = useRouter();
const students = ref([]);
const loading = ref(false);
const error = ref(null);

onMounted(async () => {
  await loadStudents();
});

const loadStudents = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const response = await axios.get('http://localhost:8080/api/tutor/student', {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    
    students.value = response.data;
    console.log('Students loaded:', students.value);
  } catch (err) {
    console.error('Error loading students:', err);
    error.value = 'Errore nel caricamento degli studenti';
  } finally {
    loading.value = false;
  }
};

const selectStudent = (student) => {
  authStore.selectStudent(student.id, student.name, student.surname, student.classroom);
  router.push('/studenti/home');
};

const getStudentInitials = (student) => {
  return `${student.name.charAt(0)}${student.surname.charAt(0)}`.toUpperCase();
};

</script>

<template>
  <div class="main-content">
    <div class="col-12">
      <Card title="Seleziona Studente" min-height="600px">
        <div class="students-container">
       
          <div v-if="loading" class="loading-state">
            <div class="spinner"></div>
            <p>Caricamento studenti...</p>
          </div>

          <div v-else-if="error" class="error-state">
            <i class="bi bi-exclamation-triangle"></i>
            <p>{{ error }}</p>
            <button @click="loadStudents" class="retry-btn">
              Riprova
            </button>
          </div>
 
          <div v-else-if="students.length > 0" class="students-grid">
            <div 
              v-for="student in students" 
              :key="student.id" 
              class="student-card"
              @click="selectStudent(student)"
            >
              <div class="student-avatar">
                {{ getStudentInitials(student) }}
              </div>
              <div class="student-info">
                <div class="student-name">
                  {{ student.name }} {{ student.surname }}
                </div>
                <div class="student-id">
                  Classe: {{ student.classroom }}
                </div>
              </div>
              <div class="student-action">
                <i class="bi bi-arrow-right"></i>
              </div>
            </div>
          </div>
          
          <div v-else class="empty-state">
            <i class="bi bi-people"></i>
            <p>Nessuno studente assegnato</p>
            <small>Non ci sono studenti collegati al tuo account tutor</small>
          </div>
        </div>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.main-content {
  flex-grow: 1;
  padding: 1rem 1.5rem;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: stretch;
  height: 100vh;
  overflow-y: auto;
}

.col-12 {
  width: 100%;
  max-width: 1200px;
}

.students-container {
  padding: 1rem;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #666;
  text-align: center;
}

.loading-state .spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #2a2f66;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state i,
.empty-state i {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
  color: #2a2f66;
}

.retry-btn {
  background-color: #2a2f66;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.25rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.2s;
}

.retry-btn:hover {
  background-color: #1e2555;
}

.students-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
  overflow-y: auto;
  flex: 1;
}

.student-card {
  display: flex;
  align-items: center;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  border: 2px solid transparent;
}

.student-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(42, 47, 102, 0.15);
  border-color: #2a2f66;
}

.student-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #2a2f66;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 1.2rem;
  margin-right: 1rem;
  flex-shrink: 0;
}

.student-info {
  flex: 1;
}

.student-name {
  font-weight: 600;
  color: #2a2f66;
  font-size: 1.1rem;
  margin-bottom: 0.5rem;
}

.student-id {
  color: #666;
  font-size: 0.9rem;
}

.student-action {
  color: #2a2f66;
  font-size: 1.2rem;
  margin-left: 1rem;
  opacity: 0.6;
  transition: opacity 0.2s;
}

.student-card:hover .student-action {
  opacity: 1;
}

.empty-state small {
  color: #999;
  margin-top: 0.5rem;
}

/* Responsive Design */
@media (max-width: 768px) {
  .students-grid {
    grid-template-columns: 1fr;
  }
  
  .student-card {
    padding: 0.75rem;
  }
  
  .student-avatar {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }
  
  .student-name {
    font-size: 1rem;
  }
}
</style>