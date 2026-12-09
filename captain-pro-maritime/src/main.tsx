import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { AppProvider } from './store'

function Root() {
  const [swActive, setSwActive] = useState(false)
  const [needRefresh, setNeedRefresh] = useState(false)
  const [update, setUpdate] = useState<(() => void) | null>(null)
  // El service worker solo existe en la versión PWA ("npm run build"), no en la de un solo archivo.
  useEffect(() => {
    if (import.meta.env.MODE === 'single' || !import.meta.env.PROD || !('serviceWorker' in navigator)) return
    import('virtual:pwa-register').then(({ registerSW }) => {
      const up = registerSW({
        onRegisteredSW: () => setSwActive(true),
        onOfflineReady: () => setSwActive(true),
        onNeedRefresh: () => setNeedRefresh(true),
      })
      setUpdate(() => () => up(true))
    }).catch(() => {})
  }, [])
  return (
    <AppProvider>
      <App swActive={swActive} needRefresh={needRefresh} refresh={() => update?.()} />
    </AppProvider>
  )
}
createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
