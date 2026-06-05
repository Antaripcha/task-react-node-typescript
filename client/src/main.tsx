import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#16161f',
            color: '#f0f0ff',
            border: '1px solid #1e1e2e',
            fontFamily: "'DM Mono', monospace",
            fontSize: '13px',
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#16161f' },
          },
          error: {
            iconTheme: { primary: '#f43f5e', secondary: '#16161f' },
          },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
)
