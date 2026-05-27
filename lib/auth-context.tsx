"use client"

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react"

interface User {
  id: string
  login: string
  lastName: string
  firstName: string
  middleName: string | null
  position: string
  phone: string | null
  role: "admin" | "employee" | "viewer"
  memoPrefix: string | null
  memoCounter: number
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (login: string, password: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const abortControllerRef = useRef<AbortController | null>(null)

  useEffect(() => {
    // Check for existing token
    const savedToken = localStorage.getItem("auth_token")
    if (savedToken) {
      verifyExistingToken(savedToken)
    } else {
      setIsLoading(false)
    }

    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  const verifyExistingToken = async (savedToken: string) => {
    // Abort previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${savedToken}` },
        signal: abortControllerRef.current.signal,
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        setToken(savedToken)
      } else {
        localStorage.removeItem("auth_token")
      }
    } catch (err) {
      // Ignore abort errors
      if (err instanceof Error && err.name !== "AbortError") {
        localStorage.removeItem("auth_token")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (loginValue: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: loginValue, password }),
      })

      if (!res.ok) return false

      const data = await res.json()
      setUser(data.user)
      setToken(data.token)
      localStorage.setItem("auth_token", data.token)
      return true
    } catch {
      return false
    }
  }

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch {
      // ignore
    }
    setUser(null)
    setToken(null)
    localStorage.removeItem("auth_token")
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
