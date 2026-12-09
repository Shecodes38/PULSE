import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import AuthGate from './AuthGate'

registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('A new PULSE update is available.')
  },
  onOfflineReady() {
    console.log('PULSE is ready to work offline.')
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthGate>
      <App />
    </AuthGate>
  </StrictMode>,
)