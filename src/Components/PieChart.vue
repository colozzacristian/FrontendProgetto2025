<script setup>
import { ref, onMounted, nextTick, watch } from 'vue';
import {
  Chart,
  ArcElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PieController,
} from 'chart.js';

Chart.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  PieController
);

const props = defineProps({
  data: {
    type: Object,
    required: true,
    default: () => ({})
  },
  title: {
    type: String,
    default: 'Assenze per Giustificare'
  },
  height: {
    type: String,
    default: '500px'
  }
});

const chartCanvas = ref(null);
let chartInstance = null;

const generateColors = (count) => {
  const baseColors = [
    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
    '#FF6B8C', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'
  ];
  
  if (count <= baseColors.length) {
    return baseColors.slice(0, count);
  }
  
  const additionalColors = [];
  for (let i = baseColors.length; i < count; i++) {
    const hue = (i * 137.508) % 360;
    additionalColors.push(`hsl(${hue}, 70%, 60%)`);
  }
  
  return [...baseColors, ...additionalColors];
};

const createChart = () => {
  const ctx = chartCanvas.value?.getContext('2d');
  if (!ctx) return;

  if (chartInstance) {
    chartInstance.destroy();
  }

  const labels = Object.keys(props.data).filter(key => props.data[key] > 0);
  const data = labels.map(key => props.data[key]);

  if (labels.length === 0) {
    return;
  }

  const colors = generateColors(labels.length);

  chartInstance = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels.map(label => label.charAt(0).toUpperCase() + label.slice(1)),
      datasets: [{
        data: data,
        backgroundColor: colors,
        borderColor: colors.map(color => color + 'CC'),
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: {
          display: true,
          text: props.title,
          color: '#2a2f66',
          font: {
            size: 16,
            weight: 'bold'
          }
        },
        legend: {
          display: true,
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const total = data.reduce((sum, value) => sum + value, 0);
              const percentage = ((context.parsed / total) * 100).toFixed(1);
              return `${context.label}: ${context.parsed} ore (${percentage}%)`;
            }
          }
        }
      }
    }
  });
};

onMounted(async () => {
  await nextTick();
  createChart();
});

watch(() => props.data, () => {
  createChart();
}, { deep: true });
</script>

<template>
  <div class="chart-container" :style="{ height: height }">
    <canvas ref="chartCanvas"></canvas>
  </div>
</template>

<style scoped>
.chart-container {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  min-width: 200px;
}
</style>