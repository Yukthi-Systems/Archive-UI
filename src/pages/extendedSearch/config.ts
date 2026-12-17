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

/**
 * EXPERIMENTAL / TEMPORARY — Extended Search
 *
 * Everything for this feature lives in `src/pages/extendedSearch/`.
 * To remove it, follow the "Extended Search: removal checklist" in
 * test/CLAUDE.md (search the code for "EXTENDED SEARCH" / "extended-search").
 *
 * Backend: Archive-Admin-API has no dedicated endpoint yet. The existing
 * `POST /archive/search` (+ `/archive/search/count`) now accepts ranges up to
 * 390 days (see `ArchiveSearchCH::validate_date_range`). If a dedicated
 * endpoint is added, change only the URLs below.
 */

import axios from 'axios'
import apiClient from '@/lib/axios'
import { auditService } from '@/api/audit'
import { AUDIT_LOG_TYPES } from '@/types/auditlogs.types'
import type {
  ArchiveSearchParams,
  ArchiveSearchResponse,
} from '@/types/archive.types'

export const EXTENDED_SEARCH_ENDPOINT = '/archive/search'
export const EXTENDED_SEARCH_COUNT_ENDPOINT = '/archive/search/count'

export const EXTENDED_MAX_DAYS = 390

export const EXTENDED_COOLDOWN_SECONDS = 90

export const EXTENDED_REQUEST_TIMEOUT_MS = 10 * 60 * 1000

const actorName = (): string => {
  try {
    const stored = localStorage.getItem('user')
    return (stored && JSON.parse(stored)?.user_name) || 'Unknown User'
  } catch {
    return 'Unknown User'
  }
}

export const extendedSearchApi = {
  search: async (
    params: ArchiveSearchParams,
    signal: AbortSignal
  ): Promise<ArchiveSearchResponse> => {
    const actor = actorName()
    try {
      const response = await apiClient.post<ArchiveSearchResponse>(
        EXTENDED_SEARCH_ENDPOINT,
        params,
        { signal, timeout: EXTENDED_REQUEST_TIMEOUT_MS }
      )
      auditService.log(
        AUDIT_LOG_TYPES.ARCHIVE_SEARCH,
        `User ${actor} ran an extended archive search`,
        `Action: Extended Archive Search
Initiated By: ${actor}
Domain: ${params.domain_name || 'All'}
Status: Success
Description: User performed an extended archive search with params: ${JSON.stringify(params)}`
      )
      return response.data
    } catch (error: any) {
      if (!axios.isCancel(error)) {
        auditService.log(
          AUDIT_LOG_TYPES.ARCHIVE_SEARCH_FAILED,
          `User ${actor} failed an extended archive search`,
          `Action: Extended Archive Search Failed
Initiated By: ${actor}
Domain: ${params.domain_name || 'All'}
Status: Failed
Error Details: ${error.response?.data?.error || error.message || 'Unknown error'}
Description: The extended archive search failed.`
        )
      }
      throw error
    }
  },

  count: async (
    params: ArchiveSearchParams,
    signal: AbortSignal
  ): Promise<number> => {
    const response = await apiClient.post<number>(
      EXTENDED_SEARCH_COUNT_ENDPOINT,
      params,
      { signal, timeout: EXTENDED_REQUEST_TIMEOUT_MS }
    )
    return Number(response.data || 0)
  },
}

export type SearchFailureKind =
  | 'timeout'
  | 'network'
  | 'invalid'
  | 'forbidden'
  | 'server'
  | 'unknown'

export interface SearchFailure {
  kind: SearchFailureKind
  title: string
  message: string
}

/** Turns an axios error into something a user can act on. */
export const describeSearchError = (error: any): SearchFailure => {
  const serverMessage: string | undefined =
    error?.response?.data?.error ||
    error?.response?.data?.message ||
    (typeof error?.response?.data === 'string'
      ? error.response.data
      : undefined)
  const status: number | undefined = error?.response?.status

  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') {
    return {
      kind: 'timeout',
      title: 'The search took too long',
      message: `It was stopped after ${EXTENDED_REQUEST_TIMEOUT_MS / 60000} minutes. Try a shorter date range or add a sender, recipient or subject filter.`,
    }
  }
  if (!error?.response) {
    return {
      kind: 'network',
      title: "Couldn't reach the server",
      message:
        'Check your connection and try again. If it keeps happening, the archive service may be down.',
    }
  }
  if (status === 400 || status === 422) {
    return {
      kind: 'invalid',
      title: 'The search was rejected',
      message:
        serverMessage ||
        'Check the filters. The date range can be at most a year.',
    }
  }
  if (status === 401 || status === 403) {
    return {
      kind: 'forbidden',
      title: "You don't have access to this search",
      message:
        serverMessage ||
        'Your account is not allowed to search this domain or mailbox.',
    }
  }
  if (status && status >= 500) {
    return {
      kind: 'server',
      title: "The server couldn't finish this search",
      message:
        (serverMessage ? `${serverMessage}. ` : '') +
        'Large date ranges can exceed server limits. Try a shorter range or more filters.',
    }
  }
  return {
    kind: 'unknown',
    title: 'Search failed',
    message: serverMessage || error?.message || 'Something went wrong.',
  }
}
