import { getToken } from '@clerk/react'
import axios, { type InternalAxiosRequestConfig, isAxiosError } from 'axios'
import { env } from '@/modules/core/lib/env'

export const UNAUTHORIZED_EVENT = 'unauthorized'

export const httpEvents = new EventTarget()

export const http = axios.create({ baseURL: env.VITE_API_URL, timeout: 20_000 })

http.interceptors.request.use(addSessionToken)
http.interceptors.response.use(undefined, announceUnauthorized)

async function addSessionToken(config: InternalAxiosRequestConfig) {
  const token = await getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
}

function announceUnauthorized(error: unknown) {
  if (isAxiosError(error) && error.response?.status === 401) {
    httpEvents.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }

  return Promise.reject(error)
}
