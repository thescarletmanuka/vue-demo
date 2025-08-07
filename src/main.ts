import { createApp } from 'vue'
import App from './App.vue'
import PrimeVue from 'primevue/config'
import Nora from '@primeuix/themes/nora'
import urql, { cacheExchange, fetchExchange } from '@urql/vue'

const app = createApp(App)

app.use(urql, {
  url: 'https://spacex-production.up.railway.app/graphql',
  exchanges: [cacheExchange, fetchExchange],
})

app.use(PrimeVue, {
  theme: {
    preset: Nora,
  },
})
app.mount('#app')
