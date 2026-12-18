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

import {
  differenceInDays,
  endOfDay,
  endOfMonth,
  isSameDay,
  startOfDay,
  startOfMonth,
  subMonths,
  startOfYear,
} from 'date-fns'
import { type DateRange } from 'react-day-picker'

export interface DateRangePreset {
  label: string
  getRange: (now?: Date) => { from: Date; to: Date }
}

/** "Last N months" goes back N calendar months to the same date. */
function lastMonths(months: number) {
  return (now = new Date()) => ({
    from: startOfDay(subMonths(now, months)),
    to: endOfDay(now),
  })
}

/** Calendar-based ranges: a month is a calendar month, not 30 days. */
export const DATE_RANGE_PRESETS: readonly DateRangePreset[] = [
  {
    label: 'This month',
    getRange: (now = new Date()) => ({
      from: startOfMonth(now),
      to: endOfDay(now),
    }),
  },
  {
    label: 'Previous month',
    getRange: (now = new Date()) => {
      const month = subMonths(now, 1)
      return { from: startOfMonth(month), to: endOfMonth(month) }
    },
  },
  { label: 'Last 1 month', getRange: lastMonths(1) },
  { label: 'Last 3 months', getRange: lastMonths(3) },
  { label: 'Last 6 months', getRange: lastMonths(6) },
  {
    label: 'This year',
    getRange: (now = new Date()) => ({
      from: startOfYear(now),
      to: endOfDay(now),
    }),
  },
  { label: 'Last 12 months', getRange: lastMonths(12) },
]

/** Default search range: the 1st of this month to today. */
export function getThisMonthRange(): DateRange {
  return { from: startOfMonth(new Date()), to: endOfDay(new Date()) }
}

/** Same rule as DateRangePicker: a range of `maxDays` or more is rejected. */
export function exceedsMaxDays(
  range: { from: Date; to: Date },
  maxDays: number
): boolean {
  return Math.abs(differenceInDays(range.to, range.from)) >= maxDays
}

/** The preset whose days match the given range, if any. */
export function findActivePreset(
  range: DateRange | undefined
): DateRangePreset | undefined {
  const start = range?.from
  const end = range?.to
  if (!start || !end) return undefined
  return DATE_RANGE_PRESETS.find(preset => {
    const { from, to } = preset.getRange()
    return isSameDay(from, start) && isSameDay(to, end)
  })
}
