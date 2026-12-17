/*
 * Copyright (C) 2026 Yukthi Systems Private Limited
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License version 3
 * as published by the Free Software Foundation.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * version 3 along with this program. If not, see
 * <https://www.gnu.org/licenses/>.
 */

import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'extended-search:cooldown-until'

const readUntil = (): number => {
  const raw = Number(localStorage.getItem(STORAGE_KEY))
  return Number.isFinite(raw) ? raw : 0
}

const secondsLeft = (until: number) =>
  Math.max(0, Math.ceil((until - Date.now()) / 1000))

export const useCooldown = (seconds: number) => {
  const [remaining, setRemaining] = useState(() => secondsLeft(readUntil()))

  const isCoolingDown = remaining > 0

  useEffect(() => {
    if (!isCoolingDown) return
    const id = setInterval(() => {
      const left = secondsLeft(readUntil())
      setRemaining(left)
      if (left <= 0) clearInterval(id)
    }, 1000)
    return () => clearInterval(id)
  }, [isCoolingDown])

  const start = useCallback(() => {
    const until = Date.now() + seconds * 1000
    localStorage.setItem(STORAGE_KEY, String(until))
    setRemaining(seconds)
  }, [seconds])

  /** Re-check storage (another tab may have started a search). */
  const refresh = useCallback(() => {
    const left = secondsLeft(readUntil())
    setRemaining(left)
    return left
  }, [])

  return { remaining, isCoolingDown, start, refresh }
}
