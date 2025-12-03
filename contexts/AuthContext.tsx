"use client"

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { useRouter } from "next/navigation"
import type { User, UserRole, LoginCredentials } from "@/lib/auth"
import { login as authLogin, logout as authLogout, getCurrentUser, storeUser, clearStoredUser, rolePaths, isAuthenticated } from "@/lib/auth"
import { getRefreshToken, authApi } from "@/lib/api"
import { decodeJWT } from "@/lib/api"

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
  isAuthenticated: boolean
  hasRole: (role: UserRole) => boolean
  refreshToken: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Load user from token/storage on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if we have a valid token
        if (isAuthenticated()) {
          const currentUser = getCurrentUser()
          if (currentUser) {
            setUser(currentUser)
          } else {
            // Try to refresh token if we have one
            const refreshToken = getRefreshToken()
            if (refreshToken) {
              try {
                await refreshTokenSilently()
              } catch (error) {
                // Refresh failed, clear everything
                clearStoredUser()
              }
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error)
      } finally {
        setLoading(false)
      }
    }

    initializeAuth()
  }, [])

  // Silent token refresh
  const refreshTokenSilently = async (): Promise<boolean> => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false

    try {
      // Check if refresh token is expired
      const decoded = decodeJWT(refreshToken)
      if (decoded && decoded.exp && Date.now() >= decoded.exp * 1000) {
        return false
      }

      const response = await authApi.refreshToken(refreshToken)
      const user = getCurrentUser()
      if (user) {
        setUser(user)
      }
      return true
    } catch (error) {
      console.error("Token refresh error:", error)
      return false
    }
  }

  // Public refresh token method
  const refreshToken = async (): Promise<boolean> => {
    return refreshTokenSilently()
  }

  const login = async (credentials: LoginCredentials) => {
    try {
      const response = await authLogin(credentials)
      
      if (response.success && response.user) {
        setUser(response.user)
        storeUser(response.user)
        
        // Redirect based on user role
        const rolePaths: Record<string, string> = {
          super_admin: "/super-admin/dashboard",
          admin: "/admin/dashboard",
          manager: "/manager/dashboard",
          cashier: "/cashier/dashboard",
          gre: "/gre/dashboard",
          hr: "/hr/dashboard",
          fnb: "/fnb/dashboard"
        }
        const redirectPath = rolePaths[response.user.role] || "/admin/dashboard"
        router.push(redirectPath)
        
        return { success: true }
      } else {
        return { success: false, error: response.error || "Login failed" }
      }
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : "An error occurred during login"
      return { success: false, error: errorMessage }
    }
  }

  const logout = async () => {
    try {
      await authLogout()
      setUser(null)
      clearStoredUser()
      router.push("/login")
    } catch (error) {
      console.error("Logout error:", error)
      // Clear local state even if API call fails
      setUser(null)
      clearStoredUser()
      router.push("/login")
    }
  }

  const isAuth = !!user && isAuthenticated()

  const hasRole = (role: UserRole): boolean => {
    return user?.role === role
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: isAuth,
        hasRole,
        refreshToken
      }}
    >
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
