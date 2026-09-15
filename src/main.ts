import { createApp } from 'vue'

import '@fontsource/archivo/latin-400.css'
import '@fontsource/archivo/latin-500.css'
import '@fontsource/archivo/latin-600.css'
import '@fontsource/archivo/latin-700.css'
import '@fontsource/archivo/latin-800.css'
import '@fontsource/archivo/latin-ext-400.css'
import '@fontsource/archivo/latin-ext-700.css'
import '@fontsource/bagel-fat-one/latin-400.css'

import './style.css'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')
