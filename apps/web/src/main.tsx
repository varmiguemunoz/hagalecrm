import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'
import { appConfig } from '@/modules/core/lib/app-config'
import { activeTheme } from '@/modules/core/theme/active-theme'
import { applyTheme } from '@/modules/core/theme/apply-theme'
import './index.css'

applyTheme(activeTheme)
document.title = appConfig.name

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
