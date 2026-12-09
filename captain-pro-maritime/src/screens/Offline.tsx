import { useEffect, useState } from 'react'
import { Wifi, WifiOff, CheckCircle2, CircleDashed, CircleDot } from 'lucide-react'
import { useApp, PREFIX } from '../store'
import { MODULES } from '../modules'
import { Btn, Panel } from '../components/ui'
import { fmt } from '../lib/num'

function usedBytes() {
  let n = 0
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(PREFIX)) n += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2 } } catch { /* */ }
  return n
}
function backup(): string {
  const data: Record<string, unknown> = {}
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i)!; if (k.startsWith(PREFIX)) data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)!) } } catch { /* */ }
  return JSON.stringify({ app: 'captain-pro-maritime', version: 1, created: new Date().toISOString(), data }, null, 2)
}

export default function Offline({ swActive }: { swActive: boolean }) {
  const { t, lang } = useApp()
  const [online, setOnline] = useState(navigator.onLine)
  const [quota, setQuota] = useState<{ usage?: number; quota?: number } | null>(null)
  const [paste, setPaste] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => {
    const a = () => setOnline(true), b = () => setOnline(false)
    addEventListener('online', a); addEventListener('offline', b)
    navigator.storage?.estimate?.().then(setQuota).catch(() => {})
    return () => { removeEventListener('online', a); removeEventListener('offline', b) }
  }, [])
  const kb = (n: number) => fmt(n / 1024, 1, lang) + ' KB'
  const mb = (n: number) => fmt(n / 1048576, 1, lang) + ' MB'

  const download = () => {
    const url = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url; a.download = `captain-pro-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const copy = async () => { try { await navigator.clipboard.writeText(backup()); setMsg(t('off.copied')) } catch { setMsg('—') } }
  const restore = () => {
    try {
      const o = JSON.parse(paste)
      if (o?.app !== 'captain-pro-maritime' || typeof o.data !== 'object') throw 0
      for (const [k, v] of Object.entries(o.data)) localStorage.setItem(PREFIX + k, JSON.stringify(v))
      setMsg(t('off.restored')); setTimeout(() => location.reload(), 600)
    } catch { setMsg(t('off.badBackup')) }
  }

  const ic = { full: <CheckCircle2 className="text-emerald-600" size={18} />, partial: <CircleDot className="text-gold-500" size={18} />, pending: <CircleDashed className="text-slate-400" size={18} /> }
  return (
    <div className="grid gap-4">
      <h1 className="font-display text-3xl sm:text-4xl text-navy-900 dark:text-white leading-none">{t('off.title')}</h1>
      <div className={'rounded-2xl p-4 flex items-center gap-3 font-semibold ' + (online ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-gold-300/30 text-gold-700 dark:text-gold-300')}>
        {online ? <Wifi /> : <WifiOff />}{t(online ? 'off.online' : 'off.offline')}
      </div>
      <Panel title={t('off.sw')}>
        <p className="text-slate-700 dark:text-slate-300">{t(swActive ? 'off.swOn' : 'off.swOff')}</p>
      </Panel>
      <Panel title={t('off.modules')}>
        <ul className="divide-y divide-slate-200 dark:divide-navy-800">
          {MODULES.map(m => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-2">
              <span className="font-semibold">{m.name}</span>
              <span className="inline-flex items-center gap-1.5 text-sm">{ic[m.offline]}{t('off.' + m.offline)}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={t('off.storage')}>
        <dl className="grid gap-1 text-sm">
          <div className="flex justify-between gap-3"><dt>{t('off.used')}</dt><dd className="tnum font-semibold">{kb(usedBytes())}</dd></div>
          {quota?.quota ? <div className="flex justify-between gap-3"><dt>{t('off.quota')}</dt><dd className="tnum">{mb(quota.usage ?? 0)} / {mb(quota.quota)}</dd></div> : null}
        </dl>
      </Panel>
      <Panel title={t('off.backup')}>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{t('off.backupBody')}</p>
        <div className="flex flex-wrap gap-2 mb-3">
          {import.meta.env.MODE !== 'single' && <Btn onClick={download}>{t('off.export')}</Btn>}
          <Btn kind="ghost" onClick={copy}>{t('off.copy')}</Btn>
        </div>
        <label className="block">
          <span className="block text-sm font-medium mb-1">{t('off.paste')}</span>
          <textarea value={paste} onChange={e => setPaste(e.target.value)} rows={3}
            className="w-full rounded-lg border border-slate-300 dark:border-navy-700 bg-white dark:bg-navy-950 p-3 font-mono text-sm" />
        </label>
        <div className="flex items-center gap-3 mt-2">
          <Btn kind="ghost" onClick={restore}>{t('off.restore')}</Btn>
          <span role="status" className="text-sm">{msg}</span>
        </div>
      </Panel>
    </div>
  )
}
