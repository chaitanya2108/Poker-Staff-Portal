// Authentication service - now integrated with backend API

import { authApi, decodeJWT, getAccessToken, getRefreshToken, storeTokens, clearTokens } from "@/lib/api"
import type { LoginResponse } from "@/types/api"

export type UserRole = "super_admin" | "admin" | "manager" | "cashier" | "gre" | "hr" | "fnb"

export interface User {
  id: string
  email: string
  fullName?: string
  role: UserRole
  username?: string // Optional for backward compatibility
}

// Role-based dashboard paths
export const rolePaths: Record<UserRole, string> = {
  super_admin: "/super-admin/dashboard",
  admin: "/admin/dashboard",
  manager: "/manager/dashboard",
  cashier: "/cashier/dashboard",
  gre: "/gre/dashboard",
  hr: "/hr/dashboard",
  fnb: "/fnb/dashboard"
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResponse {
  success: boolean
  user?: User
  error?: string
}

/**
 * Extract user information from JWT token
 */
function extractUserFromToken(accessToken: string): User | null {
  try {
    const decoded = decodeJWT(accessToken)
    if (!decoded) return null

    // Extract role from token or default to admin
    // Check if role is in token, otherwise infer from email or default to admin
    let validRole: UserRole = 'admin'
    
    if (decoded.role) {
      const role = decoded.role.toLowerCase()
      if (role === 'super_admin' || role === 'superadmin') {
        validRole = 'super_admin'
      } else if (role === 'admin') {
        validRole = 'admin'
      } else if (role === 'manager') {
        validRole = 'manager'
      } else if (role === 'cashier') {
        validRole = 'cashier'
      } else if (role === 'gre') {
        validRole = 'gre'
      } else if (role === 'hr') {
        validRole = 'hr'
      } else if (role === 'fnb' || role === 'fnb_manager') {
        validRole = 'fnb'
      }
    } else if (decoded.email) {
      // Infer role from email for test credentials
      const email = decoded.email.toLowerCase()
      if (email.includes('superadmin')) {
        validRole = 'super_admin'
      } else if (email.includes('@admin') || email.startsWith('admin@')) {
        validRole = 'admin'
      } else if (email.includes('manager')) {
        validRole = 'manager'
      } else if (email.includes('cashier')) {
        validRole = 'cashier'
      } else if (email.includes('gre')) {
        validRole = 'gre'
      } else if (email.includes('hr')) {
        validRole = 'hr'
      } else if (email.includes('fnb')) {
        validRole = 'fnb'
      }
    }

    return {
      id: decoded.sub || decoded.id || decoded.userId || "",
      email: decoded.email || "",
      fullName: decoded.fullName || decoded.name || decoded.full_name || "",
      role: validRole,
      username: decoded.username || decoded.email?.split("@")[0] || "",
    }
  } catch (error) {
    console.error("Error extracting user from token:", error)
    return null
  }
}

/**
 * Authenticate user with email and password
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  try {
    const response: LoginResponse = await authApi.login(credentials)
    
    // Extract user info from access token
    const user = extractUserFromToken(response.accessToken)
    
    if (!user) {
      return {
        success: false,
        error: "Failed to extract user information from token"
      }
    }

    // Store user info separately for quick access
    storeUser(user)

    return {
      success: true,
      user
    }
  } catch (error) {
    const errorMessage = error instanceof Error 
      ? error.message 
      : "Login failed. Please try again."
    
    return {
      success: false,
      error: errorMessage
    }
  }
}

/**
 * Logout user
 */
export async function logout(): Promise<void> {
  try {
    await authApi.logout()
  } catch (error) {
    console.error("Logout error:", error)
    // Clear tokens even if API call fails
    clearTokens()
  }
  clearStoredUser()
}

/**
 * Get current user from token or storage
 */
export function getCurrentUser(): User | null {
  // First try to get from token (most up-to-date)
  const accessToken = getAccessToken()
  if (accessToken) {
    const user = extractUserFromToken(accessToken)
    if (user) {
      // Check if token is expired
      const decoded = decodeJWT(accessToken)
      if (decoded && decoded.exp) {
        const isExpired = Date.now() >= decoded.exp * 1000
        if (!isExpired) {
          return user
        }
      }
    }
  }

  // Fallback to stored user
  return getStoredUser()
}

/**
 * Get current user from storage
 */
export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null
  
  const stored = localStorage.getItem("poker_staff_user")
  if (!stored) return null

  try {
    return JSON.parse(stored) as User
  } catch {
    return null
  }
}

/**
 * Store user in localStorage
 */
export function storeUser(user: User): void {
  if (typeof window === "undefined") return
  localStorage.setItem("poker_staff_user", JSON.stringify(user))
}

/**
 * Remove user from storage
 */
export function clearStoredUser(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem("poker_staff_user")
}

/**
 * Check if user is authenticated (has valid token)
 */
export function isAuthenticated(): boolean {
  const accessToken = getAccessToken()
  if (!accessToken) return false

  const decoded = decodeJWT(accessToken)
  if (!decoded || !decoded.exp) return false

  return Date.now() < decoded.exp * 1000
}
