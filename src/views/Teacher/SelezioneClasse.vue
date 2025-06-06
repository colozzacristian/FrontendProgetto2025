<script setup>
import Card from '@/Components/Card.vue';
import { onMounted, ref, computed } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const myClasses = ref([]);
const classes = ref([]);
const mode = computed(() => route.query.mode);
const switchValue = ref(false);

onMounted ( async () => {
  document.title = 'Selezione Classe';
  const response = await axios.get('http://localhost:8080/api/classroom/t/'+ authStore.id, {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  myClasses.value = response.data;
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

const selectClass = (classe) => {
  if (mode.value === 'appello') {
    router.push({ name: 'selezioneStudenteProfessore', query: { classId: classe.id } });
  } else if (mode.value === 'voti') {
    router.push({ name: 'votiProfessore', query: { classId: classe.id } });
  } else if (mode.value === 'lezioni') {
    router.push({ name: 'lezioniProfessore', query: { classId: classe.id } });
  }
};

</script>
<template>
  <div class="main-content">
    <div class="col-12">
    <Card title="Seleziona Classe">
      <div class="cardContent">
        <div class="switch-container">
            <input 
              class="form-check-input" 
              type="checkbox" 
              id="flexSwitchCheckDefault"
              @change="fetchAllClasses"
              v-model="switchValue"
            >
            <label class="form-check-label" for="flexSwitchCheckDefault">
              Tutte le classi
            </label>
          </div>
        </div>
        <div class="classList">
          <div v-for="classe in ( switchValue ?  classes :myClasses)" :key="classe.id" class="classItem" @click="selectClass(classe)">
            <div class="className">{{ classe.name }}</div>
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

  overflow-y: auto;

}

.classList {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
}
.classItem {
  background-color: #f0f0f0;
  border-radius: 8px;
  padding: 20px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.classItem:hover {
  background-color: #e0e0e0;
}
.className {
  font-size: 1.2rem;
  font-weight: bold;
  color: #333;
}
</style>