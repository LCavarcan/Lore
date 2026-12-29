import '@fontsource/big-shoulders-display/800.css'
import '@fontsource/big-shoulders-display/900.css'
import '@fontsource/young-serif/400.css'
import '@fontsource-variable/figtree/index.css'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root ausente')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
