<template>
  <div class="logout">
    <h1>Logging out...</h1>
  </div>
</template>


<script setup>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router';
import { onMounted } from 'vue';

const router = useRouter();
const authStore = useAuthStore();

onMounted(() => {
  try {
    authStore.logout()
    router.replace('/login');
  } catch (error) {
    console.error('Login failed:', error)
  }
});
</script>