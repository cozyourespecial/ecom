import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import { ShoppingBagProvider } from './ShoppingBagContext';
import { LoggedInUserProvider } from './LoggedInUserContext';
import { ConfigProvider } from './ConfigContext';
import { SessionProvider } from './SessionContext';
import 'bootstrap/dist/css/bootstrap.min.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider>
      <SessionProvider>
        <LoggedInUserProvider>
          <ShoppingBagProvider>
            <App />
          </ShoppingBagProvider>
        </LoggedInUserProvider>
      </SessionProvider>
    </ConfigProvider>
  </StrictMode>,
)
