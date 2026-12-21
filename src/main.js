import 'bootstrap-icons/font/bootstrap-icons.css'

import './assets/styles/base.css'
import './assets/styles/desktop.css'
import './assets/styles/windows.css'
import './assets/styles/popups.css'
import './assets/styles/startup.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
