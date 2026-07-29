import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const ToastContext = createContext(() => {})

const JEDA = 3500

export function ToastProvider({ children }) {
  const [antrean, setAntrean] = useState([])
  const timer = useRef(new Map())

  const tutup = useCallback((id) => {
    setAntrean(prev => prev.filter(t => t.id !== id))
    const jadwal = timer.current.get(id)
    if (jadwal) {
      clearTimeout(jadwal)
      timer.current.delete(id)
    }
  }, [])

  const tampilkan = useCallback((teks, jenis = 'sukses') => {
    if (!teks) return
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setAntrean(prev => [...prev, { id, teks, jenis }])
    timer.current.set(id, setTimeout(() => tutup(id), JEDA))
  }, [tutup])

  useEffect(() => {
    const jadwal = timer.current
    return () => {
      jadwal.forEach(clearTimeout)
      jadwal.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={tampilkan}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {antrean.map(t => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex max-w-sm items-start gap-3 rounded-lg border bg-white px-4 py-3 text-sm shadow-lg ${t.jenis === 'gagal' ? 'border-rose-200 text-rose-700' : 'border-emerald-200 text-forest'}`}
          >
            <span className="mt-px shrink-0 font-bold">{t.jenis === 'gagal' ? '✕' : '✓'}</span>
            <p className="min-w-0 flex-1 [overflow-wrap:anywhere]">{t.teks}</p>
            <button onClick={() => tutup(t.id)} aria-label="Tutup notifikasi" className="shrink-0 text-slate-400 hover:text-slate-600">×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
