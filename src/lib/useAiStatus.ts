import { useEffect, useState } from 'react'
import { fetchStatus } from './api'
import type { AiStatus } from './types'

let cachedStatus: AiStatus | null = null
let inflight: Promise<AiStatus> | null = null

export function useAiStatus() {
  const [status, setStatus] = useState<AiStatus | null>(cachedStatus)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!cachedStatus)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        if (!inflight) inflight = fetchStatus()
        const s = await inflight
        cachedStatus = s
        if (alive) {
          setStatus(s)
          setError(null)
        }
      } catch (e) {
        inflight = null
        if (alive) setError(e instanceof Error ? e.message : 'Could not reach server')
      } finally {
        if (alive) setLoading(false)
      }
    }
    load()
    return () => {
      alive = false
    }
  }, [])

  const refresh = async () => {
    inflight = null
    cachedStatus = null
    setLoading(true)
    try {
      const s = await fetchStatus()
      cachedStatus = s
      setStatus(s)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reach server')
    } finally {
      setLoading(false)
    }
  }

  return { status, loading, error, refresh }
}
