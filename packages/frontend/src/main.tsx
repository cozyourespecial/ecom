import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import { ShoppingBagProvider } from './ShoppingBagContext';
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    
      <ShoppingBagProvider>
        <App />
      </ShoppingBagProvider>
    
  </StrictMode>,
)
