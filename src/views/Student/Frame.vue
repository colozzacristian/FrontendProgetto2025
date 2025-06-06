<template lang="">
  <div :class="['d-flex h-100', collapsed ? 'sidebar-collapsed' : '']">
   <nav class="sidebar position-relative d-flex flex-column">
    <div class="sidebar-header ">
      <img src="@/assets/logo.png" alt="Logo" class="logo mb-2" />
      <div class="fs-6 fw-bold text-o-e">{{ authStore.student_name }} {{ authStore.student_surname }}</div>
      <div class="small">2024/25 – {{authStore.classroom}}</div>
    </div>
    <ul class="nav flex-column align-items-start flex-grow-1">
      <RouterLink to="/studenti/home" class="text-decoration-none w-100" active-class="selected">
        <li class="nav-item">
          <i class="bi bi-house-door-fill me-2"></i>
          <span class="link-text">Home</span>
        </li>
      </RouterLink>
      
      <RouterLink to="/studenti/voti" class="text-decoration-none w-100" active-class="selected">
        <li class="nav-item">
          <i class="bi bi-hand-thumbs-up-fill me-2"></i>
          <span class="link-text">Voti</span>
        </li>
      </RouterLink>
      
      <RouterLink to="/studenti/assenze" class="text-decoration-none w-100" active-class="selected">
        <li class="nav-item">
          <i class="bi bi-person-x-fill me-2"></i>
          <span class="link-text">Assenze</span>
        </li>
      </RouterLink>
      
      <RouterLink to="/studenti/calendario" class="text-decoration-none w-100" active-class="selected">
        <li class="nav-item">
          <i class="bi bi-calendar-event-fill me-2"></i>
          <span class="link-text">Eventi</span>
        </li>
      </RouterLink>
    </ul>
    
    
    <div class="logout-section">
      <button v-if="authStore.role == 'Tutor'" @click="handleChangeStudent" class="change-btn w-100 text-start">
        <i class="bi bi-people me-2"></i>
        <span class="link-text">Cambia</span>
      </button>
      <button @click="handleLogout" class="logout-btn w-100 text-start">
        <i class="bi bi-box-arrow-right me-2"></i>
        <span class="link-text">Logout</span>
      </button>
    </div>
    
    <button @click="collapsed = !collapsed"
          class="btn btn-sm toggle-btn position-absolute">
      <i :class="collapsed ? 'bi bi-chevron-right' : 'bi bi-chevron-left'"></i>
    </button>
   </nav>
   <transition name="slide" mode="out-in">
    <router-view></router-view>
    </transition>
</div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const collapsed = ref(false);
const authStore = useAuthStore();
const router = useRouter();

console.log('Auth Store:', authStore.role);

if( authStore.student_id === null ) {
  console.log('Redirecting to login no user found');
  router.push('/tutor/selezione_studente');
}

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};

const handleChangeStudent = () => {
  authStore.selectStudent(null, null, null);
  router.push('/tutor/selezione_studente');
};
</script>

<style scoped>
    .sidebar { 
  width: 160px;
  min-width: 160px; 
  transition: width 0.3s; 
  height: 100vh;
  background-color: #c4c8e6;

}
.sidebar-header {
  background-color: #2a2f66;
  color: #ffffff;
  padding: 0.5rem;
  text-align: center;
  text-overflow: ellipsis;
}

.sidebar-collapsed .sidebar { width: 65px; min-width: 65px; }
.link-text { transition: opacity 0.3s; padding-left: 0.75rem; }
.nav-item {
  padding: 1.5rem;
  font-size: larger;
  font-weight: 500;
  width: 100%;
  text-align: left;
  max-height: 80px;
}

.nav-item:hover {
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 0.5rem;
}

.sidebar-collapsed .link-text { opacity: 0; }

.logo {
  width: 48px;
  height: 48px;
  object-fit: contain;
  border: 2px solid #3b9da0;
  border-radius: 50%;
}


.toggle-btn {
  top: 50%;
  right: -12px;
  transform: translateY(-50%);
  background: #FAFAFF;
  border-radius: 50%;
  box-shadow: 0 0 4px rgba(0,0,0,0.2);
}

.text-o-e{
  overflow: hidden;
  text-overflow: ellipsis;
}

.selected {
  color: #2a2f66 !important;
}


.slide-enter-from {
  opacity: 0;
  transform: translateY(100%);
}

.slide-leave-to {
  opacity: 0;
  transform: translate(-30%);
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.4s ease;
}

.logout-section {
  margin-top: auto;
  padding: 0.5rem;
}

.change-btn {
  background: none;
  border: none;
  color: #2a2f66;
  padding: 1rem 1rem;
  font-size: larger;
  font-weight: 500;
  transition: background-color 0.3s;
  max-height: 70px;

}

.change-btn:hover {
  background-color: rgba(255, 255, 255, 0.3);
  border-radius: 0.5rem;
}

.logout-btn {
  background: none;
  border: none;
  color: #2a2f66;
  padding: 1rem 1rem;
  font-size: larger;
  font-weight: 500;
  background-color: tomato;
  transition: background-color 0.3s;
  border-radius: 0.5rem;
   max-height: 70px;

}

.logout-btn:hover {
  background-color: rgba(255, 99, 71, 0.3);
}

.sidebar-collapsed .logout-btn .link-text { 
  opacity: 0; 
}
</style>