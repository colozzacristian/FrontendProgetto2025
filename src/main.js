import router from './router/index.js'
import { createApp } from 'vue'  // For Vue 3
import { createPinia } from 'pinia'
import App from './App.vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'

const pinia = createPinia()
const app = createApp(App);

app.use(pinia)
app.use(router)
app.mount('#app')
