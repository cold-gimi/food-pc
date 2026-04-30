import { createApp } from 'vue'
import ViewUIPlus from 'view-ui-plus'
import 'view-ui-plus/dist/styles/viewuiplus.css'
import App from './App.vue'
import router from './router'
import store from './store'
import './styles/index.scss'
import './mock'

const app = createApp(App)

app.use(ViewUIPlus)
app.use(router)
app.use(store)

app.mount('#app')
