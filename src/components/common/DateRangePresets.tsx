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

import { differenceInCalendarDays, isToday, subDays } from 'date-fns'
import { type DateRange } from 'react-day-picker'
import { cn } from '@/lib/utils'

export const DATE_RANGE_PRESETS = [30, 90] as const

/** Range covering the last `days` days, ending now. */
export function getLastDaysRange(days: number): DateRange {
  const to = new Date()
  return { from: subDays(to, days), to }
}

interface DateRangePresetsProps {
  dateRange: DateRange | undefined
  setDateRange: (range: DateRange | undefined) => void
  className?: string
  /** Preset lengths in days (defaults to DATE_RANGE_PRESETS). */
  presets?: readonly number[]
}

export function DateRangePresets({
  dateRange,
  setDateRange,
  className,
  presets = DATE_RANGE_PRESETS,
}: DateRangePresetsProps) {
  const activeDays =
    dateRange?.from && dateRange?.to && isToday(dateRange.to)
      ? differenceInCalendarDays(dateRange.to, dateRange.from)
      : null

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {presets.map(days => {
        const isActive = activeDays === days
        return (
          <button
            key={days}
            type='button'
            onClick={() => setDateRange(getLastDaysRange(days))}
            aria-pressed={isActive}
            className={cn(
              'h-6 px-2.5 rounded-md border text-[11px] font-medium transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-muted-foreground border-input hover:bg-accent hover:text-accent-foreground'
            )}
          >
            {days} days
          </button>
        )
      })}
    </div>
  )
}
