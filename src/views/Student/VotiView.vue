<script setup >
import { reactive, ref, onMounted, nextTick } from 'vue';
import GradeModal from '@/Components/GradeModal.vue';
import axios from 'axios';
import { useAuthStore } from '@/stores/auth';
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';


Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend
);

const authStore = useAuthStore();
const chartCanvas = ref(null);
let chartInstance = null;

const selectedGrade = ref({
  subject:'',
  value:0,
  professor:'',
  date:'',
  description:''
});

const gradeModalRef = ref(null);

const subjects = reactive([]);

onMounted( async () => {
  const response = await axios.get('http://localhost:8080/api/grades/student/'+ authStore.student_id, {
    headers: {
      'Authorization': `Bearer ${authStore.token}`
    }
  });

  subjects.push(...(await response.data));

  await nextTick();
  createChart();
});


const average = ( array  )=> {
  let average = 0;
  for (let i = 0; i < array.length; i++) {
    average += array[i].value;
  }
  return (average / array.length);
};

const calculateGlobalAverage = () => {
  let totalGrades = 0;
  let totalSubjects = 0;

  subjects.forEach(subject => {
    if (subject.grades.length === 0) return;
    totalGrades += average(subject.grades);
    totalSubjects++;
  });

  return (totalGrades / totalSubjects).toFixed(2);
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.toLocaleString('en', { month: 'short' }).slice(0, 3);
  return `${day} ${month}`;
};

const showGrade = ( subject,gradesArray, index ) => {
  selectedGrade.value.subject = subject
  selectedGrade.value.value = gradesArray[index].value
  selectedGrade.value.professor = gradesArray[index].professor
  selectedGrade.value.date = gradesArray[index].date
  selectedGrade.value.description = gradesArray[index].description
  gradeModalRef.value?.showModal();
}

const createChart = () => {
  const ctx = chartCanvas.value?.getContext('2d');
  if (!ctx) return;

  const chartData = prepareChartData();

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: {
      responsive: true,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        title: {
          display: false,
          text: 'Voti per materia'
        },
        legend: {
          display: true,
          position: 'top'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 10,
          title: {
            display: true,
            text: 'Voti'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Data'
          }
        }
      },
      elements: {
        line: {
          tension: 0.1
        }
      }
    }
  });
};

const prepareChartData = () => {

   const generateColors = (count) => {
    const baseColors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#4BC0C0', '#9966FF'];
    const colors = [];
    for (let i = 0; i < count; i++) {
      if (i < baseColors.length) {
        colors.push(baseColors[i]);
      } else {
        // Mi servivano tanti colori
        colors.push(`rgb(${(i * 157)%255}, ${(i * 99)%255}, ${(i * 3)%255})`);
      }
    }
    return colors;
  };

  const colors = generateColors(subjects.length);
  
  const allDates = [];
  subjects.forEach(subject => {
    subject.grades.forEach(grade => {
      if (!allDates.includes(grade.date)) {
        allDates.push(grade.date);
      }
    });
  });
  allDates.sort();

  const datasets = subjects.map((subject, index) => {
    const data = allDates.map(date => {
      const gradeForDate = subject.grades.find(grade => grade.date === date);
      return gradeForDate ? gradeForDate.value : null;
    });

    return {
      label: subject.name,
      data: data,
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length] + '20',
      fill: false,
      tension: 0.1,
      spanGaps: true, 
      pointRadius: 4, 
      pointHoverRadius: 6,
      borderWidth: 2 
    };
  });


  const globalAverageData = allDates.map(currentDate => {
    const gradesUpToDate = [];
    subjects.forEach(subject => {
      subject.grades.forEach(grade => {
        if (grade.date <= currentDate) {
          gradesUpToDate.push(grade.value);
        }
      });
    });
    
    if (gradesUpToDate.length === 0) return null;
    const sum = gradesUpToDate.reduce((acc, grade) => acc + grade, 0);
    return parseFloat((sum / gradesUpToDate.length).toFixed(2));
  });

  datasets.push({
    label: 'Media Globale',
    data: globalAverageData,
    borderColor: '#FF0000',
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
    borderWidth: 3,
    borderDash: [5, 5],
    pointRadius: 3,
    pointHoverRadius: 5,
    fill: false,
    tension: 0.1,
    spanGaps: true
  });

  return {
    labels: allDates.map(date => formatDate(date)),
    datasets: datasets
  };
};

</script>

<template>
  <div class="main-content">

    <div class="chart-container">
      <h3>Voti</h3>
      <div class="global-stats">
        <span class="global-avg">Media globale: {{ calculateGlobalAverage() }}</span>
      </div>
      <canvas ref="chartCanvas"></canvas>
    </div>
    
    <div v-for="subject in subjects" :key="subject.name" class="subject-card">
      <div class="card-header"><div>{{ subject.name }}</div></div>
      <div class="grades-list">
        <div v-for="(grade, index) in subject.grades" :key="index" @click="showGrade(subject.name,subject.grades,index)" class="grade-item">
          <div class="grade-grade">{{ grade.value }}</div>
          <div class="grade-date">{{ formatDate(grade.date) }}</div>
        </div>
      </div>
      <div class="subject-footer"><div>Media</div><div class="avg">{{ average(subject.grades).toFixed(2)}}</div></div>
    </div>

    <GradeModal 
      ref="gradeModalRef"
      :grade="selectedGrade" 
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
  max-height: 75px;
  width: 100%;

}
.subject-card .card-header {
  min-width: 150px;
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
  flex-direction: column;
  background-color: #2a2f66;
  color: #ffffff;
  border-top-right-radius: 0.75rem;
  border-bottom-right-radius: 0.75rem;
  width: 5%;
  min-width: 60px;
  margin-left: auto;
  align-items: center;
  justify-content: center;
}

.avg{
  font-size: 1.5rem;
  font-weight: 600;
}

.chart-container {
  background-color: #FAFAFF;
  border-radius: 0.75rem;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.chart-container h3 {
  color: #2a2f66;
  margin-bottom: 1rem;
  text-align: center;
  font-weight: 600;
}

.chart-container canvas {
  max-height: 400px;
}

.global-stats {
  text-align: center;
  margin-bottom: 1rem;
}

.global-avg {
  background-color: #2a2f66;
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 1rem;
}


</style>