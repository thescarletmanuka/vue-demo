import { createApp } from 'vue'
import App from './App.vue'
import urql, { cacheExchange, fetchExchange } from '@urql/vue'

const app = createApp(App)

app.use(urql, {
  url: 'https://spacex-production.up.railway.app/graphql',
  exchanges: [cacheExchange, fetchExchange],
})

app.mount('#app')
