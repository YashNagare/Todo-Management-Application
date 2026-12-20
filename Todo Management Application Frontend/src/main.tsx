import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { logError } from './logger'
import './index.css'
import App from './App.tsx'

window.addEventListener('error', (event) => {
  logError('Uncaught client error', undefined, event.error)
})

window.addEventListener('unhandledrejection', (event) => {
  logError('Unhandled client promise rejection', undefined, event.reason)
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
