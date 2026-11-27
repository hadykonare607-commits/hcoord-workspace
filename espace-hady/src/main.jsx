import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErreurApp from './ErreurApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErreurApp>
      <App />
    </ErreurApp>
  </StrictMode>,
)
