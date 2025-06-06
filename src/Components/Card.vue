<script setup>
defineProps({
  title: {
    type: String,
    required: true
  },
  to: {
    type: String,
    default: null
  },
  minHeight: {
    type: String,
    default: '450px'
  },
  borderClass: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div class="card dashboard-card" :class="borderClass" :style="{ height: minHeight }">
    <component 
      :is="to ? 'RouterLink' : 'div'" 
      :to="to" 
      :class="to ? 'text-decoration-none w-100' : ''"
    >
      <div class="card-header text-white">
        {{ title }} 
        <i v-if="to" class="bi bi-arrow-right-circle-fill ms-1"></i>
      </div>
    </component>
    <div class="card-body">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped>
.dashboard-card {
  background-color: #d0d2ea;
  border: none;
  border-radius: 0.75rem;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1);
  min-width: 300px;
}

.dashboard-card .card-header {
  background-color: #2a2f66;
  border-top-left-radius: 0.75rem;
  border-top-right-radius: 0.75rem;
}
</style>