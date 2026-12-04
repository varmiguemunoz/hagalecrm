import { getToken } from '@clerk/react'
import { type MiddlewareFunction, redirect } from 'react-router'

export const requireAuth: MiddlewareFunction = async ({ request }) => {
  const token = await getToken()
  if (token) return

  const { pathname, search } = new URL(request.url)
  throw redirect(`/sign-in?redirect=${encodeURIComponent(pathname + search)}`)
}
