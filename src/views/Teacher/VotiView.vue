<script setup >
import { reactive, ref, onMounted, computed } from 'vue';
import GradeAddModal from '@/Components/GradeAddModal.vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import { useRoute } from 'vue-router';


const authStore = useAuthStore();
const route = useRoute();

const selectedGrade = ref({
  subject:'',
  value:0,
  professor:'',
  date:'',
  description:'',
  studentId: null,
  id: null
});

const gradeModalRef = ref(null);

const students = reactive([]);
const classId = computed(() => route.query.classId);

onMounted( async () => {

    document.title = 'Voti';
  const response = await axios.get('http://localhost:8080/api/grades/c/'+ classId.value + "/t/" + authStore.id, {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  const data = await response.data;
  students.push(...data);
});


const average = ( array  )=> {
  let average = 0;
  for (let i = 0; i < array.length; i++) {
    average += array[i].value;
  }
  return (average / array.length);
};



const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.toLocaleString('en', { month: 'short' }).slice(0, 3);
  return `${day} ${month}`;
};

const showGrade = ( subject,gradesArray, index ) => {
  selectedGrade.value.subject = gradesArray[index].subject;
  selectedGrade.value.value = gradesArray[index].value
  selectedGrade.value.professor = gradesArray[index].professor
  selectedGrade.value.date = gradesArray[index].date
  selectedGrade.value.description = gradesArray[index].description
  selectedGrade.value.id = gradesArray[index].id
  selectedGrade.value.studentId = null
  gradeModalRef.value?.showModal();
}

const addGrade = (studentId) => {
  selectedGrade.value.subject = ''
  selectedGrade.value.value = 0
  selectedGrade.value.professor = authStore.user?.name || ''
  selectedGrade.value.date = new Date().toISOString().split('T')[0]
  selectedGrade.value.description = ''
  selectedGrade.value.studentId = studentId
  selectedGrade.value.id = null
  gradeModalRef.value?.showModal();
}

const handleGradeSubmit = async (gradeData) => {
  try {
    const response = await axios.post('http://localhost:8080/api/grades', gradeData, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.status === 200 || response.status === 201) {
      await refreshGrades();
      console.log('Grade added successfully');
    }
  } catch (error) {
    console.error('Error adding grade:', error);
  }
}

const handleGradeEdit = async (gradeData) => {
  try {
    const response = await axios.put(`http://localhost:8080/api/grades/${gradeData.id}`, gradeData, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.status === 200) {
      await refreshGrades();
      console.log('Grade updated successfully');
    }
  } catch (error) {
    console.error('Error updating grade:', error);
  }
}

const handleGradeDelete = async (gradeId) => {
  try {
    const response = await axios.delete(`http://localhost:8080/api/grades/${gradeId}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    
    if (response.status === 200) {
      await refreshGrades();
      console.log('Grade deleted successfully');
    }
  } catch (error) {
    console.error('Error deleting grade:', error);
  }
}

const refreshGrades = async () => {
  const refreshResponse = await axios.get('http://localhost:8080/api/grades/c/'+ classId.value + "/t/" + authStore.id, {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  const refreshedData = await refreshResponse.data;
  students.splice(0, students.length, ...refreshedData);
}


</script>

<template>
  <div class="main-content">
    <div v-for="student in students" :key="student.studentId" class="subject-card">
      <div class="card-header"><div>{{ student.studentName }} {{ student.studentSurname }}</div></div>
      <div class="grades-list">
        <div v-for="(grade, index) in student.grades" :key="index" @click="showGrade('Subject',student.grades,index)" class="grade-item">
          <div class="grade-grade">{{ grade.value }}</div>
          <div class="grade-date">{{ formatDate(grade.date) }}</div>
        </div>
      </div>
      <div class="subject-footer">
        <button @click="addGrade(student.studentId)" class="add-grade-btn" title="Aggiungi voto">+</button>
        <div class="avg-container">
            <div>Media</div>
            <div class="avg">{{ student.grades.length > 0 ? average(student.grades).toFixed(2) : 'N/A' }}</div>
        </div>
      </div>
    </div>


    <GradeAddModal 
      ref="gradeModalRef"
      :grade="selectedGrade" 
      @submit="handleGradeSubmit"
      @edit="handleGradeEdit"
      @delete="handleGradeDelete"
    />
  </div>
</template>

<style scoped>
.main-content {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  padding: 24px 24px 0px 24px;
  overflow-y: scroll;
  height: 100vh;
}

.subject-card {
  background-color: #d0d2ea;
  border: none;
  border-radius: 0.75rem;
  margin: 1rem 0rem;
  display: flex;
  flex-direction: row;
  max-height: 90px;
  width: 100%;

}
.subject-card .card-header {
  min-width: 120px;
  background-color: #2a2f66;
  color: #ffffff;
  border-top-left-radius: 0.75rem;
  border-bottom-left-radius: 0.75rem;
  width: 20%;
  font-weight: 600;
  display: flex;
  justify-content: center;
  align-items: center;
}

.grades-list {
  display: flex;
  padding-left: 5px;
  gap: 10px;
  flex-wrap:nowrap;
  overflow-x: auto;
}
.grade-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #2a2f66;
  border-radius: 0.5rem;
  padding: 10px;
  min-width: 55px;
  width: 55px;
  cursor: pointer;
  transition: all 0.5ms;
}

.grade-item:hover{
  background-color: rgba(255, 255, 255, 0.3);
}

.grade-grade {
  padding: 10px;
  font-size: 1.2rem;
  font-weight: 600;
}

.grade-date {
  font-size: 0.6rem;
  color: #000000;
  font-weight: 400;
}

.subject-footer{
  display: flex;
  flex-direction: row;
  background-color: #2a2f66;
  color: #ffffff;
  border-top-right-radius: 0.75rem;
  border-bottom-right-radius: 0.75rem;
  width: 9%;
  min-width: 90px;
  margin-left: auto;
  align-items: center;
  justify-content: center;
}

.avg-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5px;
}

.avg{
  font-size: 1.5rem;
  font-weight: 600;
}

.add-grade-btn {
  background-color: #ffffff;
  color: #2a2f66;
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  font-size: 1.2rem;
  font-weight: bold;
  cursor: pointer;
  margin-top: 5px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-grade-btn:hover {
  background-color: #f0f0f0;
  transform: scale(1.1);
}


</style>