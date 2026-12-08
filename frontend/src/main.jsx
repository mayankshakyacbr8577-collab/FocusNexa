import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './components/components.css'
import './pages/pages.css'
import './pages/landing.css'
import App from './App.jsx'
import { applyTheme, getThemePreference, initSystemThemeListener } from './utils/theme.js'

// Theme is applied pre-paint by the inline script in index.html;
// re-apply here as a safety net and keep "system" in sync with the OS.
applyTheme(getThemePreference())
initSystemThemeListener()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
