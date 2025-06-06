<template>
  <div class="vh-100 d-flex justify-content-center align-items-center login-page">
    <div class="card login-card p-4 shadow">
      <h2 class="text-center text-primary mb-4">I.I. S Badoni</h2>
      <div class="text-center mb-4">
        <img src="@/assets/logo.png" alt="Logo" class="login-logo" />
      </div>
      
      <div v-if="errorMessage" class="alert alert-danger alert-dismissible fade show mb-3" role="alert">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        {{ errorMessage }}
        <button type="button" class="btn-close" @click="errorMessage = ''" aria-label="Close"><i class="bi bi-x"></i></button>
      </div>
      
      <form @submit.prevent="onSubmit">
        <div class="mb-3">
          <label for="email" class="form-label">Email</label>
          <input
            v-model="form.email"
            type="email"
            id="email"
            class="form-control rounded-pill"
            placeholder="Enter text..."
            required
          />
        </div>
        <div class="mb-3">
          <label for="password" class="form-label">Password</label>
          <input
            v-model="form.password"
            type="password"
            id="password"
            class="form-control rounded-pill"
            placeholder="Enter text..."
            required
          />
          <div class="text-end mt-1">
            <a href="#" class="small">Password dimenticata?</a>
          </div>
        </div>
        <div class="d-grid">
          <button type="submit" class="btn btn-primary rounded-pill">Accedi</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();
const errorMessage = ref('');

const form = reactive({
  email: '',
  password: '',
});

async function onSubmit() {
  errorMessage.value = '';
  let role;
  
  try {
    await authStore.login(form)
    role = authStore.role;
    switch (role) {
      case 'Tutor':
        router.push('/tutor/selezione_studente');
        break;
      case 'Teacher':
        router.push('/professori/home');
        break;
      default:
        router.push('/studenti/home');
    }
  } catch (error) {
    console.error('Login failed:', error)
    errorMessage.value = 'Credenziali non valide.';
  }
}
</script>

<style scoped>
.login-page {
  background-color: #d0d2ea; 
}

.login-card {
  width: 100%;
  max-width: 360px;
  border: none;
  border-radius: 1rem;
}

.login-logo {
  width: 120px;
  height: 120px;
  object-fit: contain;
  border-radius: 50%;
  border: 4px solid #3b9da0; 
  background-color: #000;
}

/* tighten up the “small” links */
.form-label + .text-end .small {
  font-size: 0.75rem;
}

.text-primary {
  color: #2a2f66 !important;
  font-weight: 700;
}

.alert{
  position: relative;
}

.alert .btn-close {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
}
</style>
