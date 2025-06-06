<script setup>
import { ref, reactive, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import Card from '@/Components/Card.vue';
import UnjustifiedModal from '@/Components/UnjustifiedModal.vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const authStore = useAuthStore();

const allRecords = reactive([]);
const absenceModalRef = ref(null);
const unjustifiedModalRef = ref(null);
const studentId = computed(() => route.query.studentId);


const selectedAbsence = ref({
  type: '',
  date: '',
  entryTime: '',
  exitTime: '',
  reason: '',
  detail: ''
});

onMounted(async () => {
    console.log('AssenzeView mounted');
  await loadAbsencesData();
});

const loadAbsencesData = async () => {
  try {
    const response = await axios.get('http://localhost:8080/api/attendance/student/' + studentId.value , {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
    const data = await response.data;
    
    allRecords.splice(0);
    
    data.registro.forEach(item => {
      const processedItem = {
        id: item.id,
        date: item.data,
        studentName: item.nome_studente,
        class: item.classe,
        motivation: item.motivazione,
        detail: item.dettaglio_motivazione,
        justified: item.giustificato,
        documentation: item.documentazione,
        type: item.tipo,
        hours: Math.round(item.minuti_persi / 60 * 100) / 100,
        minutes: item.minuti_persi,
      };

      if (item.tipo === 'assenza') {
        processedItem.subject = 'Assenza giornaliera';
      } else if (item.tipo === 'ritardo') {
        processedItem.entryTime = item.ora_entrata;
      } else if (item.tipo === 'uscita') {
        processedItem.exitTime = item.ora_uscita;
      }

      allRecords.push(processedItem);
    });
  } catch (error) {
    console.error('Error loading absences data:', error);
  }
};



const delays = computed(() => allRecords.filter(record => record.type === 'ritardo'));
const exits = computed(() => allRecords.filter(record => record.type === 'uscita'));



const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.toLocaleString('it', { month: 'short' });
  return `${day} ${month}`;
};

const deleteAttendance = async (record) => {
  if (!confirm('Sei sicuro di voler rimuovere la giustificazione per questa assenza?')) {
    return;
  }
  
  try {
    await axios.delete(`http://localhost:8080/api/attendance/${record.id}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    
    console.log('Justification deleted successfully');
    await loadAbsencesData();
  } catch (error) {
    console.error('Error deleting justification:', error);
    
    let errorMessage = 'Errore durante la rimozione della giustificazione. Riprova.';

    alert(errorMessage);
  }
}

const showAddAbsenceModal = () => {
  unjustifiedModalRef.value?.showModal('add', null, 'assenza');
};

const showAddExitModal = () => {
  unjustifiedModalRef.value?.showModal('add', null, 'uscita');
};

const showAddDelayModal = () => {
  unjustifiedModalRef.value?.showModal('add', null, 'ritardo');
};

const editAttendence = (record) => {
  unjustifiedModalRef.value?.showModal('edit', record);
};

const handleUnjustifiedSubmit = async (formData) => {
  console.log('Unjustified form submitted:', formData);
  
  try {
    if (formData.mode === 'add') {
      const attendanceData = {
        studentId: parseInt(studentId.value),
        type: formData.type,
        date: formData.date,
        entryTime: formData.entryTime || null,
        exitTime: formData.exitTime || null,
        motivation: formData.reason,
        dettaglio_motivazione: formData.detail,
        giustificato: false
      };

      await axios.post('http://localhost:8080/api/attendance', attendanceData, {
        headers: {
          'Authorization': `Bearer ${authStore.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Unjustified attendance created successfully');
    } else if (formData.mode === 'edit') {
      const attendanceData = {
        type: formData.type,
        date: formData.date,
        entryTime: formData.entryTime || null,
        exitTime: formData.exitTime || null,
        motivation: formData.reason,
        dettaglio_motivazione: formData.detail,
        giustificato: false
      };

      await axios.put(`http://localhost:8080/api/attendance/${formData.id}`, attendanceData, {
        headers: {
          'Authorization': `Bearer ${authStore.token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Unjustified attendance updated successfully');
    }
    
    await loadAbsencesData();
  } catch (error) {
    console.error('Error handling unjustified attendance:', error);
    
    let errorMessage = 'Errore durante il salvataggio. Riprova.';
    if (error.response?.status === 403) {
      errorMessage = 'Accesso negato. Non hai i permessi per eseguire questa operazione.';
    } else if (error.response?.data && typeof error.response.data === 'string') {
      errorMessage = error.response.data;
    }
    
    alert(errorMessage);
  }
};

const handleUnjustifiedDelete = async (recordId) => {
  try {
    await axios.delete(`http://localhost:8080/api/attendance/${recordId}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    
    console.log('Unjustified attendance deleted successfully');
    await loadAbsencesData();
  } catch (error) {
    console.error('Error deleting unjustified attendance:', error);
    
    let errorMessage = 'Errore durante l\'eliminazione. Riprova.';
    if (error.response?.status === 403) {
      errorMessage = 'Accesso negato. Non hai i permessi per eseguire questa operazione.';
    } else if (error.response?.data && typeof error.response.data === 'string') {
      errorMessage = error.response.data;
    }
    
    alert(errorMessage);
  }
};

const handleModalClose = () => {
  console.log('Modal closed');
};




</script>

<template>
  <div class="main-content">
    

    <div class="actions-section">
      <button @click="showAddAbsenceModal" class="action-btn">
        <i class="bi bi-plus"></i>
        Assenza
      </button>
      <button @click="showAddExitModal" class="action-btn">
        <i class="bi bi-plus"></i>
        Uscita Anticipata
      </button>
      <button @click="showAddDelayModal" class="action-btn">
        <i class="bi bi-plus"></i>
        Ritardo
      </button>
    </div>


    <div class="assenze-section">
      <Card title="Registro Assenze e Ritardi">
        <div class="card-body">
          <div v-for="record in allRecords.slice().sort((a, b) => new Date(b.date) - new Date(a.date))" 
               :key="record.id" 
               class="absence-card"
               :class="{'absence-type': record.type === 'assenza', 'delay-type': record.type === 'ritardo', 'exit-type': record.type === 'uscita'}">
            
            <div class="absence-header">
              <h4>
                {{ record.type === 'assenza' ? 'Assenza' : 
                   record.type === 'ritardo' ? 'Ritardo' : 'Uscita Anticipata' }}
              </h4>
              <div class="header-actions">
                <span class="absence-date">{{ formatDate(record.date) }}</span>
                <div class="action-buttons"   v-if="!record.justified">
                  <button 
                    @click="editAttendence(record)"
                    class="btn-action justify"
                    title="Giustifica"
                  >
                    <i class="bi bi-pen"></i>
                  </button>
                  <button 
                    @click="deleteAttendance(record)"
                    class="btn-action delete"
                    title="Rimuovi giustificazione"
                  >
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div class="absence-content">
              <div v-if="record.type === 'assenza'">
                <p><strong>Motivazione:</strong> {{ record.motivation }}</p>
                <p><strong>Dettaglio:</strong> {{ record.detail }}</p>
                <p><strong>Ore perse:</strong> {{ record.hours }}</p>
              </div>
              
              <div v-else-if="record.type === 'ritardo'">
                <p><strong>Entrata:</strong> {{ record.entryTime }}</p>
                <p><strong>Motivazione:</strong> {{ record.motivation }}</p>
                <p><strong>Dettaglio:</strong> {{ record.detail }}</p>
                <p><strong>Ritardo:</strong> {{ record.minutes }} minuti ({{ record.hours }} ore)</p>
              </div>
              
              <div v-else-if="record.type === 'uscita'">
                <p><strong>Uscita:</strong> {{ record.exitTime }}</p>
                <p><strong>Motivazione:</strong> {{ record.motivation }}</p>
                <p><strong>Dettaglio:</strong> {{ record.detail }}</p>
                <p><strong>Ore perse:</strong> {{ record.hours }}</p>
              </div>
              
              <div class="absence-status">
                <span :class="['status-badge', record.justified ? 'justified' : 'not-justified']">
                  {{ record.justified ? 'Giustificato/a' : 'Non giustificato/a' }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>

    <UnjustifiedModal 
      ref="unjustifiedModalRef"
      @submit="handleUnjustifiedSubmit"
      @delete="handleUnjustifiedDelete"
      @close="handleModalClose"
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

.section-header{
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: stretch;
}

.overview-section {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2rem;
  width: auto;
  flex: 1;
}

.overview-card {
  background-color: #2a2f66;
  color: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  flex: 1 1 200px;
  text-align: center;
  min-width: 200px;
  display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
}

.overview-card.warning {
  background-color: #dc3545;
}

.overview-card.info {
  background-color: #17a2b8;
}

.overview-card.pending {
  background-color: #ffc107;
  color: #2a2f66;
}

.overview-title {
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  opacity: 0.9;
}

.overview-value {
  font-size: 2rem;
  font-weight: 600;
}

.overview-subtitle {
  font-size: 0.9rem;
  color: #ffffff;
  opacity: 0.8;
}

.actions-section {
  display: flex;
  flex-direction: row;
  width: 100%;
  flex-wrap: wrap;
  margin-bottom: 2rem;
  gap: 1rem;
}

.action-btn {
  background-color: #2a2f66;
  color: #FAFAFF;
  border: none;
  border-radius: 0.5rem;
  padding: 1rem 2rem;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  width: 200px;
  min-width: 200px;
}
.action-btn i {
  margin-right: 0.5rem;
}
.action-btn:hover {
  background-color: #1a1f4d;
}

.assenze-section {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 90vh;
}

.assenze-section .card {
  width: 100%;
  height: 100%;
  min-height: 95%;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
}

.absence-card {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1rem;
  border-left: 4px solid #2a2f66;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.absence-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  background: none;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;
}

.btn-action.edit {
  color: #0d6efd;
}

.btn-action.edit:hover {
  background-color: rgba(13, 110, 253, 0.1);
}

.btn-action.justify {
  color: #198754;
}

.btn-action.justify:hover {
  background-color: rgba(25, 135, 84, 0.1);
}

.btn-action.delete {
  color: #dc3545;
}

.btn-action.delete:hover {
  background-color: rgba(220, 53, 69, 0.1);
}

.absence-date {
  background-color: #e9ecef;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.85rem;
  color: #2a2f66;
}

.absence-content p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
}

.absence-status {
  margin-top: 0.5rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.justified {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.not-justified {
  background-color: #f8d7da;
  color: #721c24;
}
</style>
