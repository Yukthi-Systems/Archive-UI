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

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Ban,
  Clock,
  FlaskConical,
  RotateCcw,
  X,
} from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArchiveLoader } from '@/components/common/ArchiveLoader'
import { EXTENDED_REQUEST_TIMEOUT_MS, type SearchFailure } from '../config'

const formatElapsed = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function ExperimentalBanner() {
  return (
    <Alert className='border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 [&>svg]:text-amber-600 dark:[&>svg]:text-amber-400'>
      <FlaskConical className='h-4 w-4' />
      <AlertDescription className='text-amber-900 dark:text-amber-200'>
        <span className='font-semibold'>
          This feature is experimental and temporary.
        </span>{' '}
        Search up to a year back. Long ranges may take a few minutes.
      </AlertDescription>
    </Alert>
  )
}

interface RunningProps {
  startedAt: number
  rangeDays: number | null
  pageNumber: number
  onCancel: () => void
}

export function SearchRunning({
  startedAt,
  rangeDays,
  pageNumber,
  onCancel,
}: RunningProps) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt) / 1000))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startedAt])

  const hint =
    elapsed < 15
      ? 'Starting the search…'
      : elapsed < 60
        ? `Scanning ${rangeDays ? `${rangeDays} days of ` : ''}archived email…`
        : elapsed < 180
          ? 'Still working. Long date ranges usually take a few minutes.'
          : 'This is taking longer than usual. You can keep waiting, or cancel and narrow the filters.'

  return (
    <div className='flex-1 flex flex-col items-center justify-center py-16 gap-6 text-center'>
      <ArchiveLoader />
      <div className='space-y-2 max-w-md px-4'>
        <div className='flex items-center justify-center gap-2 text-sm font-medium'>
          <Clock className='w-4 h-4 text-primary' />
          <span className='tabular-nums'>{formatElapsed(elapsed)}</span>
          <span className='text-muted-foreground'>elapsed</span>
          {pageNumber > 1 && (
            <Badge variant='secondary'>Page {pageNumber}</Badge>
          )}
        </div>
        <p className='text-sm text-muted-foreground' aria-live='polite'>
          {hint}
        </p>
        <p className='text-xs text-muted-foreground'>
          Keep this tab open. The search stops automatically after{' '}
          {EXTENDED_REQUEST_TIMEOUT_MS / 60000} minutes.
        </p>
      </div>
      <Button variant='outline' size='sm' onClick={onCancel} className='gap-2'>
        <X className='w-4 h-4' />
        Cancel search
      </Button>
    </div>
  )
}

interface FailedProps {
  failure: SearchFailure
  cooldownRemaining: number
  onRetry: () => void
}

export function SearchFailed({
  failure,
  cooldownRemaining,
  onRetry,
}: FailedProps) {
  return (
    <div className='flex-1 flex flex-col items-center justify-center py-16 gap-5 text-center'>
      <div className='w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center'>
        <AlertTriangle className='w-9 h-9 text-destructive' />
      </div>
      <div className='space-y-2 max-w-md px-4'>
        <h3 className='text-lg font-semibold'>{failure.title}</h3>
        <p className='text-sm text-muted-foreground leading-relaxed'>
          {failure.message}
        </p>
      </div>
      {failure.kind !== 'forbidden' && (
        <Button
          size='sm'
          onClick={onRetry}
          disabled={cooldownRemaining > 0}
          className='gap-2'
        >
          <RotateCcw className='w-4 h-4' />
          {cooldownRemaining > 0
            ? `Try again in ${cooldownRemaining}s`
            : 'Try again'}
        </Button>
      )}
    </div>
  )
}

export function SearchCancelled() {
  return (
    <EmptyMessage
      icon={<Ban className='w-10 h-10' />}
      title='Search cancelled'
      text='No results were loaded. Adjust the filters and search again when you are ready.'
    />
  )
}

function EmptyMessage({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className='flex-1 flex flex-col items-center justify-center py-20 text-center space-y-6'>
      <div className='w-24 h-24 rounded-full bg-muted/30 flex items-center justify-center text-muted-foreground/50'>
        {icon}
      </div>
      <div className='max-w-md space-y-2 px-4'>
        <h3 className='text-xl font-semibold text-foreground'>{title}</h3>
        <p className='text-sm text-muted-foreground leading-relaxed'>{text}</p>
      </div>
    </div>
  )
}
