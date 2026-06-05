import { useState, useCallback } from 'react'

interface AuthState {
  isAuthenticated: boolean
  user: { id: string; email: string; name: string } | null
  token: string | null
}

function getInitialState(): AuthState {
  const token = localStorage.getItem('auth_token')
  const userStr = localStorage.getItem('auth_user')
  if (token && userStr) {
    try {
      return {
        isAuthenticated: true,
        token,
        user: JSON.parse(userStr) as AuthState['user'],
      }
    } catch {
      // ignore parse errors
    }
  }
  return { isAuthenticated: false, user: null, token: null }
}

// Simple global-ish store using module-level state + a React wrapper
let _state: AuthState = getInitialState()
const _listeners: Array<() => void> = []

function notify() {
  _listeners.forEach((l) => l())
}

export function setAuth(token: string, user: AuthState['user']) {
  _state = { isAuthenticated: true, token, user }
  localStorage.setItem('auth_token', token)
  localStorage.setItem('auth_user', JSON.stringify(user))
  notify()
}

export function clearAuth() {
  _state = { isAuthenticated: false, token: null, user: null }
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
  notify()
}

export function useAuthStore() {
  const [, rerender] = useState(0)

  const subscribe = useCallback(() => {
    const cb = () => rerender((n) => n + 1)
    _listeners.push(cb)
    return () => {
      const idx = _listeners.indexOf(cb)
      if (idx !== -1) _listeners.splice(idx, 1)
    }
  }, [])

  // Self-subscribe on first call
  useState(subscribe)

  return {
    ..._state,
    login: setAuth,
    logout: clearAuth,
  }
}
