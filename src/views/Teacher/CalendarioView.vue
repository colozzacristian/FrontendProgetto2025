<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import EventCUModal from '@/Components/EventCUModal.vue';
const authStore = useAuthStore();

const eventModalRef = ref(null);
const currentEvent = ref({
  id: null,
  teacherId: null,
  type: '',
  startDate: '',
  finishDate: '',
  description: '',
  isNew: false
});

const currentDate = ref(new Date());
const selectedDay = ref(null);
const events = ref([]);

const weekDays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];


onMounted(async () => {
  const response = await axios.get('http://localhost:8080/api/events/teacher/'+ authStore.id, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });

  events.value = response.data;
  console.log(events.value);

});

const currentMonthYear = computed(() => {
  return currentDate.value.toLocaleDateString('it-IT', { 
    month: 'long', 
    year: 'numeric' 
  });
});

const calendarDays = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const startDate = new Date(firstDay);
  const dayOfWeek = firstDay.getDay();
  const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  startDate.setDate(firstDay.getDate() - daysToSubtract);
  
  const days = [];
  const today = new Date();

  for (let i = 0; i < 42; i++) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    
    const dayEvents = events.value.filter(event => 
      event.date === getLocalDateString(date)
    );
    
    days.push({
      date:  getLocalDateString(date),
      dayNumber: date.getDate(),
      currentMonth: date.getMonth() === month,
      isToday: date.toDateString() === today.toDateString(),
      events: dayEvents
    });
  }
  
  return days;
});

const getLocalDateString = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const previousMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() - 1, 1);
  selectedDay.value = null;
};

const nextMonth = () => {
  currentDate.value = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 1);
  selectedDay.value = null;
};

const selectDay = (day) => {
  selectedDay.value = day;
};

const formatSelectedDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('it-IT', { 
    weekday: 'long',
    day: 'numeric', 
    month: 'long',
    year: 'numeric'
  });
};

const getEventTypeLabel = (type) => {
  const labels = {
    exam: 'Verifica',
    assignment: 'Consegna',
    meeting: 'Riunione',
    event: 'Evento'
  };
  return labels[type] || type;
};

const deleteEvent = async (event) => {
  try {
    await axios.delete(`http://localhost:8080/api/events/${event.id}`, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
  }catch (error) {
    console.error('Error deleting event:', error);
  }

  refreshEvents();
}


const refreshEvents = async () => {
  selectedDay.value = null;
  const response = await axios.get('http://localhost:8080/api/events/teacher/'+ authStore.id, {
      headers: {
        'Authorization': `Bearer ${authStore.token}`
      }
    });
    
  events.value = response.data;
}

const showEventModal = (event = null) => {
  if (event) {
    currentEvent.value = { ...event };
  } else {
    currentEvent.value = {
      id: null,
      teacherId: authStore.id,
      type: '',
      startDate: '',
      finishDate: '',
      description: '',
      isNew: true
    };
  }
  eventModalRef.value?.showModal();
}

const handleEventSubmit = async (eventData) => {
  try {
    if (eventData.id) {
      await axios.put(`http://localhost:8080/api/events/${eventData.id}`, eventData, {
        headers: {
          'Authorization': `Bearer ${authStore.token}`
        }
      });
    } else {
      await axios.post('http://localhost:8080/api/events', eventData, {
        headers: {
          'Authorization': `Bearer ${authStore.token}`
        }
      });
    }
    refreshEvents();
  } catch (error) {
    console.error('Error saving event:', error);
  }
}

</script>


<template>
  <div class="main-content">
    <div class="calendar-header">
      <h3>Calendario Eventi</h3>
      <button class="addEvntBtn" @click="showEventModal()">Aggiungi Evento</button>
      <div class="month-navigation">
        <button @click="previousMonth" class="nav-btn">‹</button>
        <span class="current-month">{{ currentMonthYear }}</span>
        <button @click="nextMonth" class="nav-btn">›</button>
      </div>
    </div>

    <div class="calendar-container">
      <div class="calendar-grid">
        <div v-for="day in weekDays" :key="day" class="weekday-header">
          {{ day }}
        </div>
        
        <div 
          v-for="day in calendarDays" 
          :key="day.date"
          :class="[
            'calendar-day',
            { 'other-month': !day.currentMonth },
            { 'today': day.isToday },
            { 'has-events': day.events.length > 0 }
          ]"
          @click="selectDay(day)"
        >
          <div class="day-number">{{ day.dayNumber }}</div>
          <div class="events-indicator" v-if="day.events.length > 0">
            <div 
              v-for="event in day.events.slice(0, 3)" 
              :key="event.id"
              :class="['event-dot', `event-${event.type}`]"
            ></div>
            <div v-if="day.events.length > 3" class="more-events">+{{ day.events.length - 3 }}</div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="selectedDay && selectedDay.events.length > 0" class="events-list">
      <h4>Eventi del {{ formatSelectedDate(selectedDay.date) }}</h4>
      <div 
        v-for="event in selectedDay.events" 
        :key="event.id"
        :class="['event-card', `event-${event.type}`]"
      >
        <div class="event-header">
          <div class="event-title">{{ event.title }}</div>
          <button v-if="event.creatorId == authStore.id" class="btn btn-primary" @click="showEventModal(event)">Modifica</button>
          <button  v-if="event.creatorId == authStore.id" class="btn btn-danger" @click="deleteEvent(event)">Elimina</button>
          <div class="event-time">{{ event.time }}</div>
        </div>
        <div v-if="event.description" class="event-description">
          {{ event.description }}
        </div>
        <div class="event-footer">
          <span :class="['event-type-badge', `type-${event.type}`]">
            {{ getEventTypeLabel(event.type) }}
          </span>
          <span v-if="event.subject" class="event-subject">{{ event.subject }}</span>
        </div>
      </div>
    </div>

    <div v-else-if="!selectedDay" class="no-selection">
      <p>Seleziona un giorno per vedere gli eventi</p>
    </div>

    <div v-else class="no-events">
      <p>Nessun evento per il {{ formatSelectedDate(selectedDay.date) }}</p>
    </div>

    <EventCUModal 
      ref="eventModalRef"
      :event="currentEvent"
      @submit="handleEventSubmit"
      @edit="handleEventSubmit"
      @delete="deleteEvent"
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

.calendar-header {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  min-width: 100%;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
}

.calendar-header h3 {
  color: #2a2f66;
  margin: 0;
  font-weight: 600;
}

.month-navigation {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-btn {
  background-color: #2a2f66;
  color: white;
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 1.2rem;
  transition: background-color 0.3s;
}

.nav-btn:hover {
  background-color: #1a1f4a;
}

.current-month {
  color: #2a2f66;
  font-weight: 600;
  font-size: 1.1rem;
  min-width: 200px;
  text-align: center;
  text-transform: capitalize;
}

.calendar-container {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  background-color: #e0e0e0;
  border-radius: 0.5rem;
  overflow: hidden;
}

.weekday-header {
  background-color: #2a2f66;
  color: white;
  padding: 12px;
  text-align: center;
  font-weight: 600;
  font-size: 0.9rem;
}

.calendar-day {
  background-color: white;
  min-height: 80px;
  padding: 8px;
  cursor: pointer;
  transition: background-color 0.3s;
  display: flex;
  flex-direction: column;
  position: relative;
}

.calendar-day:hover {
  background-color: #f0f0f5;
}

.calendar-day.other-month {
  background-color: #f8f8f8;
  color: #ccc;
}

.calendar-day.today {
  background-color: #d0d2ea;
}

.calendar-day.has-events {
  border-left: 4px solid #2a2f66;
}

.day-number {
  font-weight: 600;
  margin-bottom: 4px;
}

.events-indicator {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  margin-top: auto;
}

.event-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.event-dot.event-Exam {
  background-color: #FF6384;
}

.event-dot.event-Assignment {
  background-color: #36A2EB;
}

.event-dot.event-Meeting {
  background-color: #FFCE56;
}

.event-dot.event-Event {
  background-color: #4BC0C0;
}

.more-events {
  font-size: 0.7rem;
  color: #666;
  margin-left: 4px;
}

.events-list {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.events-list h4 {
  color: #2a2f66;
  margin-bottom: 1rem;
  font-weight: 600;
  text-transform: capitalize;
}

.event-card {
  background-color: #d0d2ea;
  border-radius: 0.75rem;
  padding: 1rem;
  margin-bottom: 1rem;
  border-left: 4px solid;
}

.event-card.event-exam {
  border-left-color: #FF6384;
}

.event-card.event-assignment {
  border-left-color: #36A2EB;
}

.event-card.event-meeting {
  border-left-color: #FFCE56;
}

.event-card.event-event {
  border-left-color: #4BC0C0;
}

.event-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.5rem;
}

.event-title {
  font-weight: 600;
  color: #2a2f66;
  font-size: 1.1rem;
}

.event-time {
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
}

.event-description {
  color: #444;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.event-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.event-type-badge {
  background-color: #2a2f66;
  color: white;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.event-subject {
  color: #666;
  font-size: 0.9rem;
  font-style: italic;
}

.no-selection,
.no-events {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.no-selection p,
.no-events p {
  color: #666;
  margin: 0;
  font-style: italic;
}

.addEvntBtn{
  background-color: #2a2f66;
  color:#FFF;
  border: none;
  padding:1rem;
  border-radius: 10px;
}
</style>
