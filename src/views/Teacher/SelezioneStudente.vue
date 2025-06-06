<script setup>
import Card from '@/Components/Card.vue';
import { onMounted, ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const students = ref([]);
const classId = computed(() => route.query.classId);

onMounted ( async () => {
  document.title = 'Selezione Classe';
  const response = await axios.get('http://localhost:8080/api/students/classroom/'+ authStore.id, {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  students.value = response.data;
});

const fetchAllClasses = async () => {
  if (classes.value.length > 0) {
    return;
  }

  const response = await axios.get('http://localhost:8080/api/classroom/all', {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  classes.value = response.data;
};

const selectStudent = (student) => {
  router.push({ path:"/professori/assenze/studente", query: { studentId: student.id } });
};

const getStudentInitials = (student) => {
  return `${student.name.charAt(0)}${student.surname.charAt(0)}`.toUpperCase();
};



</script>
<template>
  <div class="main-content">
    <div class="col-12">
    <Card title="Seleziona Studente">
      <div class="cardContent">
        <div class="classList">
          <div v-for="student in students" :key="student.id" class="classItem" @click="selectStudent(student)">
            <div class="student-avatar">
                {{ getStudentInitials(student) }}
              </div>
              <div class="student-info">
                <div class="student-name">
                  {{ student.name }} {{ student.surname }}
                </div>
        </div>
        </div>
      </div>
      </div>
    </Card>
    
    </div>
  </div>
</template>
<style scoped>
.main-content{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

.col-12 {
  width: 100%;
  height: 100%;
  margin-top: 20%;
}

.switch-container {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  border: 1px solid #dee2e6;
}

.form-check-label {
  color: #2a2f66;
  font-weight: 500;
  margin-left: 0.5rem;
}

.form-check-input:checked {
  background-color: #2a2f66;
  border-color: #2a2f66;
}

.cardContent {
  height: 100%;
  overflow-y: auto;

}

.classList {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  height: 100%;
}
.classItem {
  background-color: #f0f0f0;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  display: flex;
  align-items: center;
  width: 45%;
  height: 60px;
}
.classItem:hover {
  background-color: #e0e0e0;
}
.className {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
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
</style>