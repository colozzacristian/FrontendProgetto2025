<script setup>
import { ref, onMounted, computed } from 'vue';
import GradeModal from '@/Components/GradeModal.vue';
import Card from '@/Components/Card.vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const selectedGrade = ref({
  subject: '',
  value: 0,
  professor: '',
  date: '',
  description: ''
});

const authStore = useAuthStore();

const gradeModalRef = ref(null);
const absences = ref([]);
const recentAttendances = ref([]);
const events = ref([]);
const isLoadingEvents = ref(false);

onMounted(async () => {
  const gradesResponse = await axios.get('http://localhost:8080/api/grades/student/'+ authStore.student_id + "/recent", {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });
  const gradesData = await gradesResponse.data;
  recentGrades.value = gradesData;

  try {
    const absencesResponse = await axios.get('http://localhost:8080/api/attendance/student/'+ authStore.student_id, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    const absencesData = await absencesResponse.data;
    absences.value = absencesData.registro || [];
  } catch (error) {
    console.error('Error loading absences:', error);
  }

  try {
    isLoadingEvents.value = true;
    const eventsResponse = await axios.get('http://localhost:8080/api/events/student/'+ authStore.student_id + '/next-7-days', {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    const eventsData = eventsResponse.data;
    events.value = eventsData;
  } catch (error) {
    console.error('Error loading events:', error);
  } finally {
    isLoadingEvents.value = false;
  }

  try {
    const recentAttendancesResponse = await axios.get('http://localhost:8080/api/attendance/student/'+ authStore.student_id + '/recent', {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    recentAttendances.value = recentAttendancesResponse.data || [];
  } catch (error) {
    console.error('Error loading recent attendances:', error);
  }
});

const recentGrades = ref([]);

const absencesSummary = computed(() => {
  const totalAbsences = absences.value.filter(record => record.tipo === 'assenza').length;
  const totalDelays = absences.value.filter(record => record.tipo === 'ritardo').length;
  const totalExits = absences.value.filter(record => record.tipo === 'uscita').length;
  const unjustified = absences.value.filter(record => !record.giustificato).length;
  
  const totalMinutes = absences.value.reduce((total, record) => total + (record.minuti_persi || 0), 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  return {
    totalAbsences,
    totalDelays,
    totalExits,
    unjustified,
    totalTime: `${hours}h ${minutes.toString().padStart(2, '0')}m`
  };
});


const recentAbsences = computed(() => {
  return absences.value
    .sort((a, b) => new Date(b.data) - new Date(a.data))
    .slice(0, 3);
});

const formattedRecentAttendances = computed(() => {
  return recentAttendances.value.map(attendance => ({
    ...attendance,
    formattedDate: formatDate(attendance.data),
    typeLabel: getAbsenceTypeLabel(attendance.tipo)
  }));
});

const showRecentGrade = (grade) => {
  selectedGrade.value = {
    subject: grade.subject,
    value: grade.value,
    professor: grade.professor,
    date: grade.date,
    description: grade.description
  };
  gradeModalRef.value?.showModal();
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT', { 
    day: 'numeric', 
    month: 'short' 
  });
};

const formatEventDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT', { 
    weekday: 'short',
    day: 'numeric', 
    month: 'short' 
  });
};

</script>

<template>
  <div class="main-content">
    <div class="col-lg-6 col-12 mb-3">
      <Card title="Voti Recenti" to="/studenti/voti">
        <div class="grade-card">
          <div v-for="(grade, index) in recentGrades" :key="index" class="recent-grade" @click="showRecentGrade(grade)">
            <div class="card-header">{{ grade.subject }}</div>
            <div class="grade-value">{{ grade.value }}</div>
            <div class="grade-date">{{ formatDate(grade.date) }}</div>
          </div>
          <div v-if="recentGrades.length === 0" class="no-data">
            Nessun voto disponibile
          </div>
        </div>
      </Card>
    </div>
    
    <div class="col-lg-6 col-12 mb-3">
      <Card title="Riepilogo Assenze" to="/studenti/assenze">
        <div class="absence-summary">
          <div class="summary-stats">
            <div class="stat-item">
              <div class="stat-value">{{ absencesSummary.totalAbsences }}</div>
              <div class="stat-label">Assenze</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ absencesSummary.totalDelays }}</div>
              <div class="stat-label">Ritardi</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ absencesSummary.totalExits }}</div>
              <div class="stat-label">Uscite</div>
            </div>
          </div>
          
          <div class="recent-absences">
            <h6>Recenti:</h6>
            <div v-for="absence in recentAbsences" :key="absence.id" class="recent-absence-item">
              <span class="absence-type">{{ absence.tipo }}</span>
              <span class="absence-date">{{ formatDate(absence.data) }}</span>
              <span :class="['absence-status', absence.giustificato ? 'justified' : 'not-justified']">
                {{ absence.giustificato ? '✓' : '✗' }}
              </span>
            </div>
            
            <div v-if="recentAbsences.length === 0" class="no-data">
              Nessuna assenza registrata
            </div>
          </div>
          
          <div class="total-time">
            <strong>Tempo totale perso: {{ absencesSummary.totalTime }}</strong>
          </div>
        </div>
      </Card>
    </div>
    
    <div class="col-12">
      <Card title="Prossimi Eventi" to="/studenti/calendario" min-height="450px">
        <div class="events-container">
          <div v-if="isLoadingEvents" class="loading-state">
            <i class="bi bi-hourglass-split"></i>
            <p>Caricamento eventi...</p>
          </div>
          
          <div v-else-if="events.length > 0">
            <div v-for="event in events" :key="event.id" class="event-item">
              <div class="event-date">
                <div class="event-day">{{ formatEventDate(event.eventDate || event.date) }}</div>
                <div class="event-time">{{ event.eventTime || event.time }}</div>
                 <span :class="['event-type-badge', `type-${event.eventType || event.type}`]">
                    {{ event.type }}
                  </span>
                  <span v-if="event.subjectName || event.subject" class="event-subject">{{ event.subjectName || event.subject }}</span>
              </div>
              <div class="event-details">
                <div class="event-title">{{ event.title }}</div>
                <div class="event-description">{{ event.description }}</div>
                <div class="event-meta">
                 
                  
                </div>
              </div>
            </div>
          </div>
          
          <div v-else class="no-data">
            <i class="bi bi-calendar-event"></i>
            <p>Nessun evento in programma</p>
          </div>
        </div>
      </Card>

      <!-- TODO fare bento layout e aggiungere le note -->
    </div>

    <GradeModal 
      ref="gradeModalRef"
      :grade="selectedGrade" 
    />
  </div>
</template>

<style scoped>
.bg-light {
  background-color: #c4c8e6 !important;
}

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

.col-lg-6 {
  height: fit-content;
}

.col-12 {
  height: 450px;
}

.grade-card {
  display: flex;
  flex-direction: column;
  flex-wrap: wrap;
  overflow-x: auto;
  overflow-y: hidden;
  justify-content: center;
  align-items: center;
  gap: 10px;
  height: 100%;
  padding: 1rem;
}

.recent-grade {
  display: flex;
  flex-direction: column;
  color: #2a2f66;
  background-color: #FAFAFF;
  width: 120px;
  border-radius: 0.5rem;
  height: 120px;
  cursor: pointer;
  transition: transform 0.2s;
}

.recent-grade:hover {
  transform: scale(1.05);
}

.recent-grade .card-header {
    background-color: #2a2f66;
  color: #ffffff;
  border-top-left-radius: 0.5rem;
  border-top-right-radius: 0.5rem;
  width: 100%;
  height: 65px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  line-height: 1.2;
  padding: 0.5rem;
  text-align: center;
}

.recent-grade .grade-value {
  font-size: 1.8rem;
  font-weight: 600;
  color: #2a2f66;
  text-align: center;
  margin-top: 0.5rem;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.recent-grade .grade-date {
  font-size: 0.7rem;
  color: #666;
  text-align: center;
  padding: 0.25rem;
}

.absence-summary {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  height: 100%;
  padding: 1rem;
}

.summary-stats {
  display: flex;
  flex-direction: row;
  justify-content:space-evenly;
  gap: 1rem;
}

.stat-item {
  text-align: center;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  flex: 1;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2a2f66;
}

.stat-label {
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.25rem;
}

.recent-absences h6 {
  color: #2a2f66;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.recent-absence-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background-color: #f8f9fa;
  border-radius: 0.25rem;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
}

.absence-type {
  font-weight: 500;
  color: #2a2f66;
  width: 100px;
  text-align: left;
}

.absence-date {
  color: #666;
}

.absence-status.justified {
  color: #28a745;
  font-weight: bold;
}

.absence-status.not-justified {
  color: #dc3545;
  font-weight: bold;
}

.total-time {
  text-align: center;
  padding: 1rem;
  background-color: #2a2f66;
  color: white;
  border-radius: 0.5rem;
  margin-top: auto;
}

.events-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
  height: 100%;
  overflow-y: auto;
}

.event-item {
  display: flex;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
  padding: 1rem;
  border-left: 4px solid #2a2f66;
}

.event-date {
  min-width: 100px;
  text-align: center;
  margin-right: 1rem;
}

.event-day {
  font-weight: 600;
  color: #2a2f66;
  font-size: 0.9rem;
}

.event-time {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 1rem;
}

.event-details {
  flex: 1;
}

.event-title {
  font-weight: 600;
  color: #2a2f66;
  margin-bottom: 0.25rem;
}

.event-description {
  color: #666;
  font-size: 0.9rem;
  margin-bottom: 0.5rem;
}

.event-meta {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.event-type-badge {
  background-color: #2a2f66;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 0.7rem;
  font-weight: 500;
  margin-right: 0.5rem;
}

.event-subject {
  color: #666;
  font-size: 0.8rem;
  font-style: italic;
}

.no-data {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
  font-style: italic;
  height: 100%;
  text-align: center;
}

.no-data i {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  opacity: 0.5;
}

.no-data p {
  margin: 0;
}
</style>
 