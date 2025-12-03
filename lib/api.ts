// API Client for backend communication

import type { LoginRequest, LoginResponse, RefreshTokenRequest, RefreshTokenResponse, ApiError } from "@/types/api"
import type {
  User,
  Room,
  Table,
  TableSeat,
  CashierDailyReport,
  PlayerAccount,
  TransactionsResponse,
  TableLedgerEntry,
  AttendanceLog,
  Expense,
  AuditLog,
  AdminPingResponse,
  ListUsersParams,
  ListTablesParams,
  GetTransactionsParams,
  GetTableLedgerParams,
  GetAttendanceParams,
  GetExpensesParams,
  GetAuditLogsParams,
} from "@/types/dashboard"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

/**
 * Get stored access token
 */
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("accessToken")
}

/**
 * Get stored refresh token
 */
export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("refreshToken")
}

/**
 * Store tokens
 */
export function storeTokens(tokens: LoginResponse | RefreshTokenResponse): void {
  if (typeof window === "undefined") return
  localStorage.setItem("accessToken", tokens.accessToken)
  localStorage.setItem("refreshToken", tokens.refreshToken)
}

/**
 * Clear tokens
 */
export function clearTokens(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem("accessToken")
  localStorage.removeItem("refreshToken")
}

/**
 * Decode JWT token (simple base64 decode, no verification)
 * For production, use a proper JWT library
 */
export function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload)
  } catch (error) {
    console.error('Error decoding JWT:', error)
    return null
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(token: string): boolean {
  const decoded = decodeJWT(token)
  if (!decoded || !decoded.exp) return true
  return Date.now() >= decoded.exp * 1000
}

/**
 * Make authenticated API request
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let accessToken = getAccessToken()
  
  // Check if token is expired and try to refresh
  if (accessToken && isTokenExpired(accessToken)) {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try {
        const { authApi } = await import('./api')
        const refreshResponse = await authApi.refreshToken(refreshToken)
        accessToken = refreshResponse.accessToken
      } catch (error) {
        console.error('Failed to refresh token:', error)
        // Clear tokens and redirect to login
        clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        throw new Error('Session expired. Please login again.')
      }
    } else {
      clearTokens()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      throw new Error('No refresh token available. Please login again.')
    }
  }

  if (!accessToken) {
    clearTokens()
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
    throw new Error('No access token available. Please login again.')
  }
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

    headers['Authorization'] = `Bearer ${accessToken}`

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    // Unauthorized - try to refresh token once more
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try {
        const { authApi } = await import('./api')
        const refreshResponse = await authApi.refreshToken(refreshToken)
        accessToken = refreshResponse.accessToken
        headers['Authorization'] = `Bearer ${accessToken}`
        
        // Retry the request with new token
        const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
        })
        
        if (!retryResponse.ok) {
          const error: ApiError = await retryResponse.json().catch(() => ({
            statusCode: retryResponse.status,
            message: retryResponse.statusText || 'An error occurred',
    }))
    throw new Error(
      typeof error.message === 'string' 
        ? error.message 
        : error.message.join(', ')
    )
        }
        
        return retryResponse.json()
      } catch (error) {
        clearTokens()
        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }
        throw new Error('Session expired. Please login again.')
      }
    } else {
      clearTokens()
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
      throw new Error('Unauthorized. Please login again.')
    }
  }

  if (!response.ok) {
    // Handle 403 errors (authorization/permission errors)
    if (response.status === 403) {
      let error: ApiError
      try {
        const text = await response.text()
        try {
          error = JSON.parse(text)
        } catch {
          error = {
            statusCode: 403,
            message: text || 'Insufficient permissions',
            error: 'FORBIDDEN',
          }
        }
      } catch {
        error = {
          statusCode: 403,
          message: 'Insufficient permissions',
          error: 'FORBIDDEN',
        }
      }
      
      const errorObj = new Error(
        typeof error.message === 'string' 
          ? error.message 
          : Array.isArray(error.message) ? error.message.join(', ')
          : 'Insufficient permissions'
      )
      ;(errorObj as any).statusCode = 403
      ;(errorObj as any).is403 = true
      ;(errorObj as any).is404 = false
      ;(errorObj as any).is500 = false
      throw errorObj
    }
    
    // Handle 404 errors gracefully (endpoint not implemented yet)
    if (response.status === 404) {
      const errorMessage = `Cannot ${options.method || 'GET'} ${endpoint}`
      const error = new Error(errorMessage)
      // Add a flag to indicate this is a 404
      ;(error as any).is404 = true
      ;(error as any).is500 = false
      ;(error as any).is403 = false
      throw error
    }
    
    // Handle 500 errors gracefully (server error)
    if (response.status === 500) {
      const errorMessage = `Internal server error for ${options.method || 'GET'} ${endpoint}`
      const error = new Error(errorMessage)
      // Add flags to indicate this is a 500
      ;(error as any).is500 = true
      ;(error as any).is404 = false
      ;(error as any).is403 = false
      throw error
    }
    
    // For other errors, try to parse the error response
    let error: ApiError
    try {
      const text = await response.text()
      try {
        error = JSON.parse(text)
      } catch {
        error = {
          statusCode: response.status,
          message: text || response.statusText || 'An error occurred',
        }
      }
    } catch {
      error = {
        statusCode: response.status,
        message: response.statusText || 'An error occurred',
      }
    }
    
    const errorObj = new Error(
      typeof error.message === 'string' 
        ? error.message 
        : Array.isArray(error.message) ? error.message.join(', ')
        : 'An error occurred'
    )
    // Add status code info
    ;(errorObj as any).statusCode = response.status
    ;(errorObj as any).is404 = false
    ;(errorObj as any).is500 = response.status === 500
    ;(errorObj as any).is403 = response.status === 403
    throw errorObj
  }

  return response.json()
}

/**
 * Auth API Service
 */
export const authApi = {
  /**
   * Login with email and password
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        const error: ApiError = await response.json().catch(() => ({
          statusCode: response.status,
          message: response.statusText || 'Login failed',
        }))
        
        throw new Error(
          typeof error.message === 'string' 
            ? error.message 
            : error.message.join(', ')
        )
      }

      const data: LoginResponse = await response.json()
      storeTokens(data)
      return data
    } catch (error) {
      // Handle network errors (CORS, connection issues, etc.)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error(
          `Failed to connect to backend server. Please ensure:\n` +
          `1. Backend is running at ${API_BASE_URL}\n` +
          `2. CORS is configured to allow requests from ${typeof window !== 'undefined' ? window.location.origin : 'your frontend'}\n` +
          `3. The /auth/login endpoint exists and handles OPTIONS requests`
        )
      }
      throw error
    }
  },

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      })

      if (!response.ok) {
        const error: ApiError = await response.json().catch(() => ({
          statusCode: response.status,
          message: response.statusText || 'Token refresh failed',
        }))
        
        throw new Error(
          typeof error.message === 'string' 
            ? error.message 
            : error.message.join(', ')
        )
      }

      const data: RefreshTokenResponse = await response.json()
      storeTokens(data)
      return data
    } catch (error) {
      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error(
          `Failed to connect to backend server at ${API_BASE_URL}`
        )
      }
      throw error
    }
  },

  /**
   * Logout (invalidate tokens)
   */
  async logout(): Promise<void> {
    const accessToken = getAccessToken()
    
    if (accessToken) {
      try {
        await fetch(`${API_BASE_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
        })
      } catch (error) {
        // Even if logout fails, clear local tokens
        console.error('Logout API error:', error)
      }
    }
    
    clearTokens()
  },
}

/**
 * Generic API request helper
 */
export async function apiGet<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'GET' })
}

export async function apiPost<T>(endpoint: string, data?: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
  })
}

export async function apiPut<T>(endpoint: string, data?: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
  })
}

export async function apiDelete<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: 'DELETE' })
}

export async function apiPatch<T>(endpoint: string, data?: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'PATCH',
    body: data ? JSON.stringify(data) : undefined,
  })
}

/**
 * Mock data generators for unimplemented APIs
 */
const mockData = {
  users: [] as User[],
  
  rooms: [
    { id: '1', name: 'Main Room', address: '123 Main St', timezone: 'UTC', isActive: true, createdAt: new Date().toISOString() },
    { id: '2', name: 'VIP Room', address: '456 VIP Ave', timezone: 'UTC', isActive: true, createdAt: new Date().toISOString() },
  ] as Room[],
  
  tables: [
    { id: '1', name: 'Table 1', roomId: '1', gameType: 'TEXAS_HOLDEM', stakes: '10/20', maxSeats: 9, status: 'OPEN', createdAt: new Date().toISOString() },
    { id: '2', name: 'Table 2', roomId: '1', gameType: 'OMAHA', stakes: '25/50', maxSeats: 9, status: 'CLOSED', createdAt: new Date().toISOString() },
  ] as Table[],
  
  creditRequests: [
    { id: '1', userId: '1', playerName: 'John Doe', email: 'john@example.com', amount: 50000, description: 'Credit request', currency: 'INR', status: 'PENDING', reviewedBy: null, reviewerName: null, approvalNotes: null, rejectionReason: null, createdAt: new Date().toISOString(), reviewedAt: null, processedAt: null },
  ],
  
  kycRequests: [
    { id: '1', userId: '1', playerName: 'John Doe', email: 'john@example.com', documentFrontUrl: null, documentBackUrl: null, selfieUrl: null, documentType: null, status: 'PENDING', reviewedBy: null, reviewerName: null, reviewNotes: null, rejectionReason: null, submittedAt: new Date().toISOString(), reviewedAt: null },
  ],
  
  waitlist: [
    { id: '1', userId: '1', playerName: 'John Doe', alias: 'JD', email: 'john@example.com', phone: '+1234567890', tableId: null, tableName: null, gameType: "Texas Hold'em", buyInMin: 1000, buyInMax: 5000, sessionTime: '2 hours', status: 'waiting', position: 1, seatedAt: null, seatNumber: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  ],
  
  tournaments: [
    { id: '1', name: 'Daily Tournament', description: 'Daily poker tournament', tournamentType: 'Freezeout', gameType: 'TEXAS_HOLDEM', buyIn: 5000, rake: 500, guaranteedPrizePool: 50000, currentPrizePool: 0, maxPlayers: 50, currentPlayers: 0, minPlayers: 2, startingChips: 10000, levelDuration: 15, lateRegistration: 60, registrationStart: new Date().toISOString(), registrationEnd: new Date(Date.now() + 3600000).toISOString(), startTime: new Date(Date.now() + 3600000).toISOString(), enableBreaks: true, allowRebuys: false, satelliteTournament: false, status: 'Scheduled', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), startedAt: null, completedAt: null },
  ],
}

/**
 * Dashboard API Service
 * 
 * Real APIs are integrated for implemented endpoints.
 * Mock data is used for endpoints that haven't been implemented yet.
 */
export const dashboardApi = {
  // ========== User Management APIs (IMPLEMENTED) ==========
  
  /**
   * Get current authenticated user
   */
  async getCurrentUser(): Promise<User> {
    return apiGet<User>('/users/me')
  },

  /**
   * List users with optional filtering
   */
  async listUsers(params?: ListUsersParams): Promise<User[]> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.role) queryParams.append('role', params.role)
    if (params?.q) queryParams.append('q', params.q)
    if (params?.active !== undefined) queryParams.append('active', String(params.active))
      if (params?.kyc_status) queryParams.append('kyc_status', params.kyc_status)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
    
    const query = queryParams.toString()
      const users = await apiGet<any[]>(`/admin/users${query ? `?${query}` : ''}`)
      
      // Transform API response to match User type
      return users.map(user => {
        // Parse fullName into firstName and lastName
        const fullName = user.fullName || user.full_name || ''
        const nameParts = fullName.trim().split(/\s+/)
        const firstName = nameParts[0] || ''
        const lastName = nameParts.slice(1).join(' ') || ''
        
        return {
          id: user.id,
          email: user.email,
          phone: user.phone || null,
          isActive: user.isActive ?? user.is_active ?? true,
          createdAt: user.createdAt || user.created_at,
          profile: {
            firstName,
            lastName,
            dob: null,
            avatarUrl: null,
          },
          roles: user.roles || (user.role ? [user.role] : []),
          lastLogin: user.lastLoginAt || user.last_login_at || null,
        }
      })
    } catch (error: any) {
      if (error.is404) {
        console.warn('Users API not implemented, using mock data')
        return mockData.users || []
      }
      throw error
    }
  },

  /**
   * Get user by ID
   */
  async getUser(id: string): Promise<User> {
    try {
      const user = await apiGet<any>(`/admin/users/${id}`)
      
      // Transform API response to match User type
      const fullName = user.fullName || user.full_name || ''
      const nameParts = fullName.trim().split(/\s+/)
      const firstName = nameParts[0] || ''
      const lastName = nameParts.slice(1).join(' ') || ''
      
      return {
        id: user.id,
        email: user.email,
        phone: user.phone || null,
        isActive: user.isActive ?? user.is_active ?? true,
        createdAt: user.createdAt || user.created_at,
        profile: {
          firstName,
          lastName,
          dob: null,
          avatarUrl: null,
        },
        roles: user.roles || (user.role ? [user.role] : []),
        lastLogin: user.lastLoginAt || user.last_login_at || null,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get user API not implemented, using mock data')
        return mockData.users?.[0] || {} as User
      }
      throw error
    }
  },

  /**
   * Create new user
   */
  async createUser(data: {
    email: string
    password: string
    fullName: string
    phone?: string
    username?: string
    role: 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'CASHIER' | 'GRE' | 'HR' | 'FNB' | 'PLAYER'
    isActive?: boolean
  }): Promise<User> {
    try {
      return apiPost<User>('/admin/users', data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create user API not implemented, using mock data')
        return { id: Date.now().toString(), ...data, isActive: data.isActive ?? true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as User
      }
      throw error
    }
  },

  /**
   * Update user
   */
  async updateUser(id: string, data: {
    email?: string
    fullName?: string
    phone?: string
    username?: string
    role?: string
    isActive?: boolean
    kycStatus?: string
    creditLimit?: number
    creditEnabled?: boolean
  }): Promise<User> {
    try {
      return apiPut<User>(`/admin/users/${id}`, data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update user API not implemented, using mock data')
        return { id, ...data, updatedAt: new Date().toISOString() } as User
      }
      throw error
    }
  },

  /**
   * Delete/deactivate user
   */
  async deleteUser(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/users/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete user API not implemented, using mock response')
        return { success: true, message: 'User deactivated successfully' }
      }
      throw error
    }
  },

  /**
   * Reset user password
   */
  async resetUserPassword(id: string, password: string): Promise<{ success: boolean }> {
    try {
      return apiPatch<{ success: boolean }>(`/admin/users/${id}/password`, { password })
    } catch (error: any) {
      if (error.is404) {
        console.warn('Reset password API not implemented, using mock response')
        return { success: true }
      }
      throw error
    }
  },

  /**
   * Admin ping (health check)
   */
  async ping(): Promise<AdminPingResponse> {
    try {
      return apiGet<AdminPingResponse>('/admin/ping')
    } catch (error: any) {
      if (error.is404) {
        console.warn('Ping API not implemented, using mock response')
        return { ok: true, roleCheck: 'passed' }
      }
      throw error
    }
  },

  // ========== Rooms Management APIs (IMPLEMENTED) ==========

  /**
   * List all rooms
   */
  async listRooms(params?: { is_active?: boolean }): Promise<Room[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active))
      
      const query = queryParams.toString()
      const rooms = await apiGet<any[]>(`/admin/rooms${query ? `?${query}` : ''}`)
      
      // Transform API response to match Room type
      return rooms.map(room => ({
        id: room.id,
        name: room.name,
        address: room.description || '',
        timezone: 'UTC', // Default timezone
        isActive: room.isActive,
        createdAt: room.createdAt,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Rooms API not implemented, using mock data')
        return mockData.rooms
      }
      throw error
    }
  },

  /**
   * Get room by ID
   */
  async getRoom(id: string): Promise<Room> {
    try {
      const room = await apiGet<any>(`/admin/rooms/${id}`)
      
      // Transform API response to match Room type
      return {
        id: room.id,
        name: room.name,
        address: room.description || '',
        timezone: 'UTC', // Default timezone
        isActive: room.isActive,
        createdAt: room.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get room API not implemented, using mock data')
        return mockData.rooms.find(r => r.id === id) || mockData.rooms[0]
      }
      throw error
    }
  },

  /**
   * Create new room
   */
  async createRoom(data: {
    name: string
    description?: string
    capacity?: number
    isActive?: boolean
  }): Promise<Room> {
    try {
      const room = await apiPost<any>('/admin/rooms', data)
      
      // Transform API response to match Room type
      return {
        id: room.id,
        name: room.name,
        address: room.description || '',
        timezone: 'UTC',
        isActive: room.isActive,
        createdAt: room.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create room API not implemented, using mock data')
        const newRoom: Room = {
          id: Date.now().toString(),
          name: data.name,
          address: data.description || '',
          timezone: 'UTC',
          isActive: data.isActive ?? true,
          createdAt: new Date().toISOString(),
        }
        mockData.rooms.push(newRoom)
        return newRoom
      }
      throw error
    }
  },

  /**
   * Update room
   */
  async updateRoom(id: string, data: {
    name?: string
    description?: string
    capacity?: number
    isActive?: boolean
  }): Promise<Room> {
    try {
      const room = await apiPut<any>(`/admin/rooms/${id}`, data)
      
      // Transform API response to match Room type
      return {
        id: room.id,
        name: room.name,
        address: room.description || '',
        timezone: 'UTC',
        isActive: room.isActive,
        createdAt: room.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update room API not implemented, using mock data')
        const room = mockData.rooms.find(r => r.id === id)
        if (room) {
          if (data.name) room.name = data.name
          if (data.description !== undefined) room.address = data.description
          if (data.isActive !== undefined) room.isActive = data.isActive
          return room
        }
        throw new Error('Room not found')
      }
      throw error
    }
  },

  /**
   * Delete room
   */
  async deleteRoom(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/rooms/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete room API not implemented, using mock response')
        const index = mockData.rooms.findIndex(r => r.id === id)
        if (index !== -1) {
          mockData.rooms.splice(index, 1)
        }
        return { success: true, message: 'Room deleted successfully' }
      }
      throw error
    }
  },

  // ========== Tables Management APIs (IMPLEMENTED) ==========

  /**
   * List tables with optional room filter
   */
  async listTables(params?: ListTablesParams & { status?: string; dealer_id?: string }): Promise<Table[]> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.room_id) queryParams.append('room_id', params.room_id)
      if (params?.status) queryParams.append('status', params.status)
      if (params?.dealer_id) queryParams.append('dealer_id', params.dealer_id)
    
    const query = queryParams.toString()
      const tables = await apiGet<any[]>(`/admin/tables${query ? `?${query}` : ''}`)
      
      // Transform API response to match Table type
      // Backend returns minBuyin/maxBuyin as strings (BigInt), but we use them for display
      return tables.map(table => ({
        id: table.id,
        name: table.name || '',
        roomId: table.roomId || table.room_id || '',
        gameType: table.gameType || table.game_type,
        stakes: `${table.smallBlind || table.small_blind || 0}/${table.bigBlind || table.big_blind || 0}`, // Convert to stakes format
        maxSeats: table.maxPlayers || table.max_players || 9,
        status: (table.status === 'OPEN' || table.status === 'open') ? 'OPEN' : 'CLOSED', // Map status
        createdAt: table.createdAt || table.created_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Tables API not implemented, using mock data')
        let tables = mockData.tables
        if (params?.room_id) {
          tables = tables.filter(t => t.roomId === params.room_id)
        }
        if (params?.status) {
          tables = tables.filter(t => t.status === params.status)
        }
        return tables
      }
      throw error
    }
  },

  /**
   * Get table by ID
   */
  async getTable(id: string): Promise<Table> {
    try {
      const table = await apiGet<any>(`/admin/tables/${id}`)
      
      // Transform API response to match Table type
      return {
        id: table.id,
        name: table.name || '',
        roomId: table.roomId || '',
        gameType: table.gameType,
        stakes: `${table.smallBlind}/${table.bigBlind}`, // Convert to stakes format
        maxSeats: table.maxPlayers,
        status: table.status === 'OPEN' ? 'OPEN' : 'CLOSED',
        createdAt: table.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get table API not implemented, using mock data')
        return mockData.tables.find(t => t.id === id) || mockData.tables[0]
      }
      throw error
    }
  },

  /**
   * Get table seat map
   */
  async getTableSeatMap(id: string): Promise<TableSeat[]> {
    try {
      const seats = await apiGet<any[]>(`/admin/tables/${id}/seatmap`)
      
      // Transform API response to match TableSeat type
      // Backend returns chips as string (BigInt)
      return seats.map(seat => ({
        id: seat.id,
        tableId: seat.tableId || seat.table_id,
        seatNo: seat.seatNumber || seat.seat_number,
        status: seat.status,
        playerUserId: seat.playerId || seat.player_id || null,
        playerEmail: null, // Not in API response
        playerName: seat.playerName || seat.player_name || null,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Table seatmap API not implemented, using mock data')
        // Generate mock seats
        const table = mockData.tables.find(t => t.id === id) || mockData.tables[0]
        return Array.from({ length: table.maxSeats }, (_, i) => ({
          id: `${id}-seat-${i + 1}`,
          tableId: id,
          seatNo: i + 1,
          status: 'EMPTY' as const,
          playerUserId: null,
          playerEmail: null,
          playerName: null,
        }))
      }
      throw error
    }
  },

  /**
   * Create new table
   */
  async createTable(data: {
    name?: string
    roomId: string
    gameType: string
    stakes?: string
    smallBlind?: number
    bigBlind?: number
    minBuyin?: number
    maxBuyin?: number
    maxSeats?: number
    maxPlayers?: number
    rakePercentage?: number
    callTimeDuration?: number
    cashoutWindow?: number
    isAutoRake?: boolean
  }): Promise<Table> {
    try {
      // Parse stakes if provided, otherwise use smallBlind/bigBlind
      let smallBlind = data.smallBlind
      let bigBlind = data.bigBlind
      
      if (data.stakes && !smallBlind && !bigBlind) {
        const [sb, bb] = data.stakes.split('/').map(Number)
        smallBlind = sb
        bigBlind = bb
      }
      
      const requestData: any = {
        roomId: data.roomId,
        gameType: data.gameType,
        smallBlind: smallBlind || 10,
        bigBlind: bigBlind || 20,
        minBuyin: data.minBuyin || 1000,
        maxBuyin: data.maxBuyin || 10000,
        maxPlayers: data.maxPlayers || data.maxSeats || 9,
      }
      
      if (data.name) requestData.name = data.name
      if (data.rakePercentage !== undefined) requestData.rakePercentage = data.rakePercentage
      if (data.callTimeDuration !== undefined) requestData.callTimeDuration = data.callTimeDuration
      if (data.cashoutWindow !== undefined) requestData.cashoutWindow = data.cashoutWindow
      if (data.isAutoRake !== undefined) requestData.isAutoRake = data.isAutoRake
      
      const table = await apiPost<any>('/admin/tables', requestData)
      
      // Transform API response to match Table type
      return {
        id: table.id,
        name: table.name || '',
        roomId: table.roomId || '',
        gameType: table.gameType,
        stakes: `${table.smallBlind}/${table.bigBlind}`,
        maxSeats: table.maxPlayers,
        status: table.status === 'OPEN' ? 'OPEN' : 'CLOSED',
        createdAt: table.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create table API not implemented, using mock data')
        const stakes = data.stakes || `${data.smallBlind || 10}/${data.bigBlind || 20}`
        const newTable: Table = {
          id: Date.now().toString(),
          name: data.name || `Table ${Date.now()}`,
          roomId: data.roomId,
          gameType: data.gameType,
          stakes: stakes,
          maxSeats: data.maxSeats || data.maxPlayers || 9,
          status: 'CLOSED',
          createdAt: new Date().toISOString(),
        }
        mockData.tables.push(newTable)
        return newTable
      }
      throw error
    }
  },

  /**
   * Update table
   */
  async updateTable(id: string, data: {
    name?: string
    roomId?: string
    gameType?: string
    smallBlind?: number
    bigBlind?: number
    minBuyin?: number
    maxBuyin?: number
    maxPlayers?: number
    rakePercentage?: number
    callTimeDuration?: number
    cashoutWindow?: number
    isAutoRake?: boolean
  }): Promise<Table> {
    try {
      const table = await apiPut<any>(`/admin/tables/${id}`, data)
      
      // Transform API response to match Table type
      return {
        id: table.id,
        name: table.name || '',
        roomId: table.roomId || '',
        gameType: table.gameType,
        stakes: `${table.smallBlind}/${table.bigBlind}`,
        maxSeats: table.maxPlayers,
        status: table.status === 'OPEN' ? 'OPEN' : 'CLOSED',
        createdAt: table.createdAt,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update table API not implemented, using mock data')
        const table = mockData.tables.find(t => t.id === id)
        if (table) {
          if (data.name) table.name = data.name
          if (data.roomId) table.roomId = data.roomId
          if (data.gameType) table.gameType = data.gameType
          if (data.maxPlayers) table.maxSeats = data.maxPlayers
          return table
        }
        throw new Error('Table not found')
      }
      throw error
    }
  },

  /**
   * Open table
   */
  async openTable(id: string): Promise<{ success: boolean; table: Table }> {
    try {
      const result = await apiPost<{ success: boolean; table: any }>(`/admin/tables/${id}/open`)
      
      // Transform API response
      return {
        success: result.success,
        table: {
          id: result.table.id,
          name: result.table.name || '',
          roomId: result.table.roomId || '',
          gameType: result.table.gameType,
          stakes: `${result.table.smallBlind}/${result.table.bigBlind}`,
          maxSeats: result.table.maxPlayers,
          status: result.table.status === 'OPEN' ? 'OPEN' : 'CLOSED',
          createdAt: result.table.createdAt,
        }
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Open table API not implemented, using mock data')
        const table = mockData.tables.find(t => t.id === id)
        if (table) {
          table.status = 'OPEN'
          return { success: true, table }
        }
        throw new Error('Table not found')
      }
      throw error
    }
  },

  /**
   * Close table
   */
  async closeTable(id: string): Promise<{ success: boolean; table: Table }> {
    try {
      const result = await apiPost<{ success: boolean; table: any }>(`/admin/tables/${id}/close`)
      
      // Transform API response
      return {
        success: result.success,
        table: {
          id: result.table.id,
          name: result.table.name || '',
          roomId: result.table.roomId || '',
          gameType: result.table.gameType,
          stakes: `${result.table.smallBlind}/${result.table.bigBlind}`,
          maxSeats: result.table.maxPlayers,
          status: result.table.status === 'OPEN' ? 'OPEN' : 'CLOSED',
          createdAt: result.table.createdAt,
        }
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Close table API not implemented, using mock data')
        const table = mockData.tables.find(t => t.id === id)
        if (table) {
          table.status = 'CLOSED'
          return { success: true, table }
        }
        throw new Error('Table not found')
      }
      throw error
    }
  },

  /**
   * Delete table
   */
  async deleteTable(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/tables/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete table API not implemented, using mock response')
        const index = mockData.tables.findIndex(t => t.id === id)
        if (index !== -1) {
          mockData.tables.splice(index, 1)
        }
        return { success: true, message: 'Table deleted successfully' }
      }
      throw error
    }
  },

  /**
   * Assign dealer to table
   */
  async assignDealerToTable(tableId: string, dealerId: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiPost<{ success: boolean; message: string }>(`/admin/tables/${tableId}/assign-dealer`, { dealerId })
    } catch (error: any) {
      if (error.is404) {
        console.warn('Assign dealer API not implemented, using mock data')
        return { success: true, message: 'Dealer assigned successfully' }
      }
      throw error
    }
  },

  /**
   * Assign player to table seat
   */
  async assignPlayerToTable(tableId: string, playerId: string, seatNumber?: number, chips?: number): Promise<{ success: boolean; message: string; seat?: any }> {
    try {
      const requestData: any = { playerId }
      if (seatNumber !== undefined) requestData.seatNumber = seatNumber
      if (chips !== undefined) requestData.chips = chips
      
      return apiPost<{ success: boolean; message: string; seat?: any }>(`/admin/tables/${tableId}/assign-player`, requestData)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Assign player API not implemented, using mock response')
        return { success: true, message: `Player assigned to seat ${seatNumber || 1} successfully` }
      }
      throw error
    }
  },

  /**
   * Remove player from table seat
   */
  async removePlayerFromTable(tableId: string, seatNumber: number): Promise<{ success: boolean; message: string }> {
    try {
      return apiPost<{ success: boolean; message: string }>(`/admin/tables/${tableId}/remove-player`, { seatNumber })
    } catch (error: any) {
      if (error.is404) {
        console.warn('Remove player API not implemented, using mock response')
        return { success: true, message: `Player removed from seat ${seatNumber} successfully` }
      }
      throw error
    }
  },

  // ========== KYC Management APIs (IMPLEMENTED) ==========

  /**
   * List KYC requests with optional filtering
   */
  async listKycRequests(params?: {
    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
    user_id?: string
    limit?: number
    offset?: number
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.user_id) queryParams.append('user_id', params.user_id)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      return apiGet<any[]>(`/admin/kyc/requests${query ? `?${query}` : ''}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('KYC requests API not implemented, using mock data')
        let requests = mockData.kycRequests
        if (params?.status) {
          requests = requests.filter(r => r.status === params.status)
        }
        if (params?.user_id) {
          requests = requests.filter(r => r.userId === params.user_id)
        }
        return requests
      }
      throw error
    }
  },

  /**
   * Get KYC request by ID
   */
  async getKycRequest(id: string): Promise<any> {
    try {
      return apiGet<any>(`/admin/kyc/requests/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get KYC request API not implemented, using mock data')
        return mockData.kycRequests.find(r => r.id === id) || mockData.kycRequests[0]
      }
      throw error
    }
  },

  /**
   * Get pending KYC count
   */
  async getPendingKycCount(): Promise<{ count: number }> {
    try {
      return apiGet<{ count: number }>('/admin/kyc/requests/count')
    } catch (error: any) {
      if (error.is404) {
        console.warn('Pending KYC count API not implemented, using mock data')
        return { count: mockData.kycRequests.filter(r => r.status === 'PENDING').length }
      }
      throw error
    }
  },

  /**
   * Approve KYC request
   */
  async approveKycRequest(id: string, notes?: string): Promise<{ success: boolean; message: string; kycRequest?: any }> {
    try {
      const result = await apiPost<{ success: boolean; message: string; kycRequest: any }>(`/admin/kyc/requests/${id}/approve`, { notes })
      return result
    } catch (error: any) {
      if (error.is404) {
        console.warn('Approve KYC API not implemented, using mock response')
        const request = mockData.kycRequests.find(r => r.id === id)
        if (request) {
          request.status = 'APPROVED'
          request.reviewedAt = new Date().toISOString()
          request.reviewNotes = notes || null
        }
        return { 
          success: true, 
          message: 'KYC request approved successfully',
          kycRequest: request
        }
      }
      throw error
    }
  },

  /**
   * Reject KYC request
   */
  async rejectKycRequest(id: string, reason?: string): Promise<{ success: boolean; message: string; kycRequest?: any }> {
    try {
      const result = await apiPost<{ success: boolean; message: string; kycRequest: any }>(`/admin/kyc/requests/${id}/reject`, { reason })
      return result
    } catch (error: any) {
      if (error.is404) {
        console.warn('Reject KYC API not implemented, using mock response')
        const request = mockData.kycRequests.find(r => r.id === id)
        if (request) {
          request.status = 'REJECTED'
          request.rejectionReason = reason || 'Rejected'
          request.reviewedAt = new Date().toISOString()
        }
        return { 
          success: true, 
          message: 'KYC request rejected successfully',
          kycRequest: request
        }
      }
      throw error
    }
  },

  // ========== Credit Management APIs (IMPLEMENTED) ==========

  /**
   * List credit requests with optional filtering
   */
  async listCreditRequests(params?: {
    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
    user_id?: string
    limit?: number
    offset?: number
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.user_id) queryParams.append('user_id', params.user_id)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const requests = await apiGet<any[]>(`/admin/credit/requests${query ? `?${query}` : ''}`)
      
      // Transform API response - backend returns amount as string (BigInt)
      return requests.map((req: any) => ({
        ...req,
        id: req.id,
        userId: req.userId || req.user_id,
        playerName: req.playerName || req.player_name,
        email: req.email,
        amount: typeof req.amount === 'string' ? req.amount : String(req.amount || '0'),
        description: req.description || null,
        currency: req.currency || 'INR',
        status: req.status,
        reviewedBy: req.reviewedBy || req.reviewed_by || null,
        reviewerName: req.reviewerName || req.reviewer_name || null,
        approvalNotes: req.approvalNotes || req.approval_notes || null,
        rejectionReason: req.rejectionReason || req.rejection_reason || null,
        createdAt: req.createdAt || req.created_at,
        reviewedAt: req.reviewedAt || req.reviewed_at || null,
        processedAt: req.processedAt || req.processed_at || null,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Credit requests API not implemented, using mock data')
        let requests = mockData.creditRequests
        if (params?.status) {
          requests = requests.filter(r => r.status === params.status)
        }
        if (params?.user_id) {
          requests = requests.filter(r => r.userId === params.user_id)
        }
        return requests
      }
      throw error
    }
  },

  /**
   * Get credit request by ID
   */
  async getCreditRequest(id: string): Promise<any> {
    try {
      const req = await apiGet<any>(`/admin/credit/requests/${id}`)
      
      // Transform API response - backend returns amount as string (BigInt)
      return {
        ...req,
        id: req.id,
        userId: req.userId || req.user_id,
        playerName: req.playerName || req.player_name,
        email: req.email,
        amount: typeof req.amount === 'string' ? req.amount : String(req.amount || '0'),
        description: req.description || null,
        currency: req.currency || 'INR',
        status: req.status,
        reviewedBy: req.reviewedBy || req.reviewed_by || null,
        reviewerName: req.reviewerName || req.reviewer_name || null,
        approvalNotes: req.approvalNotes || req.approval_notes || null,
        rejectionReason: req.rejectionReason || req.rejection_reason || null,
        createdAt: req.createdAt || req.created_at,
        reviewedAt: req.reviewedAt || req.reviewed_at || null,
        processedAt: req.processedAt || req.processed_at || null,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get credit request API not implemented, using mock data')
        return mockData.creditRequests.find(r => r.id === id) || mockData.creditRequests[0]
      }
      throw error
    }
  },

  /**
   * Get pending credit count
   */
  async getPendingCreditCount(): Promise<{ count: number }> {
    try {
      return apiGet<{ count: number }>('/admin/credit/requests/count')
    } catch (error: any) {
      if (error.is404) {
        console.warn('Pending credit count API not implemented, using mock data')
        return { count: mockData.creditRequests.filter(r => r.status === 'PENDING').length }
      }
      throw error
    }
  },

  /**
   * Approve credit request
   * Returns the updated credit request and the created transaction
   */
  async approveCreditRequest(id: string, notes?: string): Promise<{ 
    success: boolean
    message: string
    creditRequest?: any
    transaction?: any
  }> {
    try {
      const result = await apiPost<{ 
        success: boolean
        message: string
        creditRequest: any
        transaction: any
      }>(`/admin/credit/requests/${id}/approve`, { notes })
      return result
    } catch (error: any) {
      if (error.is404) {
        console.warn('Approve credit API not implemented, using mock response')
        const request = mockData.creditRequests.find(r => r.id === id)
        if (request) {
          request.status = 'APPROVED'
          request.approvalNotes = notes || null
          request.reviewedAt = new Date().toISOString()
          request.processedAt = new Date().toISOString()
        }
        return { 
          success: true, 
          message: 'Credit request approved successfully',
          creditRequest: request,
          transaction: {
            id: `txn-${Date.now()}`,
            userId: request?.userId,
            transactionType: 'credit_approval',
            amount: String(request?.amount || '0'),
            currency: request?.currency || 'INR',
            status: 'completed',
            createdAt: new Date().toISOString()
          }
        }
      }
      throw error
    }
  },

  /**
   * Reject credit request
   */
  async rejectCreditRequest(id: string, reason?: string): Promise<{ 
    success: boolean
    message: string
    creditRequest?: any
  }> {
    try {
      const result = await apiPost<{ 
        success: boolean
        message: string
        creditRequest: any
      }>(`/admin/credit/requests/${id}/reject`, { reason })
      return result
    } catch (error: any) {
      if (error.is404) {
        console.warn('Reject credit API not implemented, using mock response')
        const request = mockData.creditRequests.find(r => r.id === id)
        if (request) {
          request.status = 'REJECTED'
          request.rejectionReason = reason || 'Rejected'
          request.reviewedAt = new Date().toISOString()
        }
        return { 
          success: true, 
          message: 'Credit request rejected successfully',
          creditRequest: request
        }
      }
      throw error
    }
  },

  // ========== Waitlist Management APIs (IMPLEMENTED) ==========

  /**
   * List waitlist entries
   */
  async listWaitlistEntries(params?: {
    status?: 'waiting' | 'seated' | 'available' | 'cancelled'
    table_id?: string
    user_id?: string
    limit?: number
    offset?: number
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.table_id) queryParams.append('table_id', params.table_id)
      if (params?.user_id) queryParams.append('user_id', params.user_id)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const entries = await apiGet<any[]>(`/admin/waitlist${query ? `?${query}` : ''}`)
      
      // Transform API response to match frontend expectations
      // Backend returns buyInMin/buyInMax as strings (BigInt)
      return entries.map((entry: any) => ({
        id: entry.id,
        userId: entry.userId || entry.user_id,
        player_name: entry.playerName || entry.player_name,
        alias: entry.alias || null,
        email: entry.email || '',
        phone: entry.phone || null,
        game_type: entry.gameType || entry.game_type,
        buy_in_min: entry.buyInMin ? (typeof entry.buyInMin === 'string' ? parseInt(entry.buyInMin, 10) : entry.buyInMin) : null,
        buy_in_max: entry.buyInMax ? (typeof entry.buyInMax === 'string' ? parseInt(entry.buyInMax, 10) : entry.buyInMax) : null,
        session_time: entry.sessionTime || entry.session_time || null,
        status: entry.status || 'waiting',
        position: entry.position || null,
        tableId: entry.tableId || entry.table_id || null,
        tableName: entry.tableName || entry.table_name || null,
        seatNumber: entry.seatNumber || entry.seat_number || null,
        seatedAt: entry.seatedAt || entry.seated_at || null,
        createdAt: entry.createdAt || entry.created_at,
        updatedAt: entry.updatedAt || entry.updated_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Waitlist API not implemented, using mock data')
        let entries = mockData.waitlist
        if (params?.status) {
          entries = entries.filter(e => e.status === params.status)
        }
        if (params?.table_id) {
          entries = entries.filter(e => e.tableId === params.table_id)
        }
        if (params?.user_id) {
          entries = entries.filter(e => e.userId === params.user_id)
        }
        return entries
      }
      throw error
    }
  },

  /**
   * Get waitlist entries (alias for listWaitlistEntries for backward compatibility)
   */
  async getWaitlist(params?: {
    status?: 'waiting' | 'seated' | 'available' | 'cancelled'
    table_id?: string
    user_id?: string
    limit?: number
    offset?: number
  }): Promise<any[]> {
    return this.listWaitlistEntries(params)
  },

  /**
   * Add player to waitlist
   */
  async addToWaitlist(data: {
    userId: string
    tableId?: string
    gameType: 'TEXAS_HOLDEM' | 'OMAHA' | 'POT_LIMIT_OMAHA' | 'SEVEN_CARD_STUD'
    buyInMin?: number
    buyInMax?: number
    sessionTime?: string
  }): Promise<{ success: boolean; message: string; waitlistEntry?: any }> {
    try {
      const response = await apiPost<{ success: boolean; message: string; waitlistEntry?: any }>('/admin/waitlist', data)
      
      // Transform response if needed
      if (response.waitlistEntry) {
        response.waitlistEntry = {
          ...response.waitlistEntry,
          player_name: response.waitlistEntry.playerName || response.waitlistEntry.player_name,
          game_type: response.waitlistEntry.gameType || response.waitlistEntry.game_type,
          buy_in_min: response.waitlistEntry.buyInMin ? (typeof response.waitlistEntry.buyInMin === 'string' ? parseInt(response.waitlistEntry.buyInMin, 10) : response.waitlistEntry.buyInMin) : null,
          buy_in_max: response.waitlistEntry.buyInMax ? (typeof response.waitlistEntry.buyInMax === 'string' ? parseInt(response.waitlistEntry.buyInMax, 10) : response.waitlistEntry.buyInMax) : null,
          session_time: response.waitlistEntry.sessionTime || response.waitlistEntry.session_time || null,
        }
      }
      
      return response
    } catch (error: any) {
      if (error.is404) {
        console.warn('Add to waitlist API not implemented, using mock response')
        const newEntry = {
          id: Date.now().toString(),
          userId: data.userId,
          playerName: 'Player',
          email: '',
          gameType: data.gameType,
          buyInMin: data.buyInMin?.toString() || null,
          buyInMax: data.buyInMax?.toString() || null,
          sessionTime: data.sessionTime || null,
          status: 'waiting',
          position: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        return {
          success: true,
          message: 'Player added to waitlist successfully',
          waitlistEntry: newEntry,
        }
      }
      throw error
    }
  },

  /**
   * Remove player from waitlist
   */
  async removeFromWaitlist(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/waitlist/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Remove from waitlist API not implemented, using mock response')
        return { success: true, message: 'Player removed from waitlist successfully' }
      }
      throw error
    }
  },

  /**
   * Seat player from waitlist
   */
  async seatPlayerFromWaitlist(id: string, data: {
    tableId: string
    seatNumber?: number
  }): Promise<{ success: boolean; message: string; waitlistEntry?: any; seat?: any }> {
    try {
      return apiPost<{ success: boolean; message: string; waitlistEntry?: any; seat?: any }>(`/admin/waitlist/${id}/seat`, data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Seat player from waitlist API not implemented, using mock response')
        return {
          success: true,
          message: `Player seated at seat ${data.seatNumber || 1} successfully`,
          waitlistEntry: {
            id,
            status: 'seated',
            tableId: data.tableId,
            seatNumber: data.seatNumber || 1,
            seatedAt: new Date().toISOString(),
          },
          seat: {
            id: Date.now().toString(),
            tableId: data.tableId,
            seatNumber: data.seatNumber || 1,
            status: 'OCCUPIED',
            createdAt: new Date().toISOString(),
          },
        }
      }
      throw error
    }
  },

  // ========== Tournament Management APIs (IMPLEMENTED) ==========

  /**
   * List tournaments
   */
  async listTournaments(params?: {
    status?: 'Scheduled' | 'Registration_Open' | 'In_Progress' | 'Completed' | 'Cancelled'
    limit?: number
    offset?: number
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const tournaments = await apiGet<any[]>(`/admin/tournaments${query ? `?${query}` : ''}`)
      
      // Transform API response - monetary values are strings (BigInt)
      // Backend returns all monetary values as strings to handle BigInt
      return tournaments.map((tournament: any) => ({
        ...tournament,
        id: tournament.id,
        name: tournament.name,
        description: tournament.description,
        buyIn: typeof tournament.buyIn === 'string' ? tournament.buyIn : (tournament.buy_in || String(tournament.buyIn || '0')),
        rake: typeof tournament.rake === 'string' ? tournament.rake : String(tournament.rake || '0'),
        guaranteedPrizePool: typeof tournament.guaranteedPrizePool === 'string' ? tournament.guaranteedPrizePool : (tournament.guaranteed_prize_pool || String(tournament.guaranteedPrizePool || '0')),
        currentPrizePool: typeof tournament.currentPrizePool === 'string' ? tournament.currentPrizePool : (tournament.current_prize_pool || String(tournament.currentPrizePool || '0')),
        startingChips: tournament.startingChips || tournament.starting_chips || 0,
        tournamentType: tournament.tournamentType || tournament.tournament_type,
        gameType: tournament.gameType || tournament.game_type,
        maxPlayers: tournament.maxPlayers || tournament.max_players || 0,
        minPlayers: tournament.minPlayers || tournament.min_players || 0,
        currentPlayers: tournament.currentPlayers || tournament.current_players || 0,
        levelDuration: tournament.levelDuration || tournament.level_duration || 0,
        lateRegistration: tournament.lateRegistration || tournament.late_registration || 0,
        registrationStart: tournament.registrationStart || tournament.registration_start,
        registrationEnd: tournament.registrationEnd || tournament.registration_end,
        startTime: tournament.startTime || tournament.start_time,
        enableBreaks: tournament.enableBreaks !== undefined ? tournament.enableBreaks : (tournament.enable_breaks !== undefined ? tournament.enable_breaks : false),
        allowRebuys: tournament.allowRebuys !== undefined ? tournament.allowRebuys : (tournament.allow_rebuys !== undefined ? tournament.allow_rebuys : false),
        satelliteTournament: tournament.satelliteTournament !== undefined ? tournament.satelliteTournament : (tournament.satellite_tournament !== undefined ? tournament.satellite_tournament : false),
        status: tournament.status,
        createdAt: tournament.createdAt || tournament.created_at,
        updatedAt: tournament.updatedAt || tournament.updated_at,
        startedAt: tournament.startedAt || tournament.started_at || null,
        completedAt: tournament.completedAt || tournament.completed_at || null,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Tournaments API not implemented, using mock data')
        return mockData.tournaments
      }
      throw error
    }
  },

  /**
   * Get tournament by ID
   */
  async getTournament(id: string): Promise<any> {
    try {
      const tournament = await apiGet<any>(`/admin/tournaments/${id}`)
      
      // Transform API response - monetary values are strings (BigInt)
      return {
        ...tournament,
        id: tournament.id,
        name: tournament.name,
        description: tournament.description,
        buyIn: typeof tournament.buyIn === 'string' ? tournament.buyIn : (tournament.buy_in || String(tournament.buyIn || '0')),
        rake: typeof tournament.rake === 'string' ? tournament.rake : String(tournament.rake || '0'),
        guaranteedPrizePool: typeof tournament.guaranteedPrizePool === 'string' ? tournament.guaranteedPrizePool : (tournament.guaranteed_prize_pool || String(tournament.guaranteedPrizePool || '0')),
        currentPrizePool: typeof tournament.currentPrizePool === 'string' ? tournament.currentPrizePool : (tournament.current_prize_pool || String(tournament.currentPrizePool || '0')),
        startingChips: tournament.startingChips || tournament.starting_chips || 0,
        tournamentType: tournament.tournamentType || tournament.tournament_type,
        gameType: tournament.gameType || tournament.game_type,
        maxPlayers: tournament.maxPlayers || tournament.max_players || 0,
        minPlayers: tournament.minPlayers || tournament.min_players || 0,
        currentPlayers: tournament.currentPlayers || tournament.current_players || 0,
        levelDuration: tournament.levelDuration || tournament.level_duration || 0,
        lateRegistration: tournament.lateRegistration || tournament.late_registration || 0,
        registrationStart: tournament.registrationStart || tournament.registration_start,
        registrationEnd: tournament.registrationEnd || tournament.registration_end,
        startTime: tournament.startTime || tournament.start_time,
        enableBreaks: tournament.enableBreaks !== undefined ? tournament.enableBreaks : (tournament.enable_breaks !== undefined ? tournament.enable_breaks : false),
        allowRebuys: tournament.allowRebuys !== undefined ? tournament.allowRebuys : (tournament.allow_rebuys !== undefined ? tournament.allow_rebuys : false),
        satelliteTournament: tournament.satelliteTournament !== undefined ? tournament.satelliteTournament : (tournament.satellite_tournament !== undefined ? tournament.satellite_tournament : false),
        status: tournament.status,
        createdAt: tournament.createdAt || tournament.created_at,
        updatedAt: tournament.updatedAt || tournament.updated_at,
        startedAt: tournament.startedAt || tournament.started_at || null,
        completedAt: tournament.completedAt || tournament.completed_at || null,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Get tournament API not implemented, using mock data')
        return mockData.tournaments.find(t => t.id === id) || mockData.tournaments[0]
      }
      throw error
    }
  },

  /**
   * Create tournament
   */
  async createTournament(data: {
    name: string
    description?: string
    tournamentType: 'Freezeout' | 'Rebuy' | 'Satellite'
    gameType: 'TEXAS_HOLDEM' | 'OMAHA' | 'POT_LIMIT_OMAHA' | 'SEVEN_CARD_STUD'
    buyIn: number
    rake: number
    guaranteedPrizePool?: number
    maxPlayers: number
    minPlayers: number
    startingChips: number
    levelDuration: number
    lateRegistration: number
    registrationStart: string
    registrationEnd: string
    startTime: string
    enableBreaks: boolean
    allowRebuys: boolean
    satelliteTournament: boolean
  }): Promise<any> {
    try {
      const tournament = await apiPost<any>('/admin/tournaments', data)
      
      // Transform response - backend returns monetary values as strings (BigInt)
      return {
        ...tournament,
        id: tournament.id,
        name: tournament.name,
        description: tournament.description,
        buyIn: typeof tournament.buyIn === 'string' ? tournament.buyIn : (tournament.buy_in || String(tournament.buyIn || '0')),
        rake: typeof tournament.rake === 'string' ? tournament.rake : String(tournament.rake || '0'),
        guaranteedPrizePool: typeof tournament.guaranteedPrizePool === 'string' ? tournament.guaranteedPrizePool : (tournament.guaranteed_prize_pool || String(tournament.guaranteedPrizePool || '0')),
        currentPrizePool: typeof tournament.currentPrizePool === 'string' ? tournament.currentPrizePool : (tournament.current_prize_pool || String(tournament.currentPrizePool || '0')),
        startingChips: tournament.startingChips || tournament.starting_chips || 0,
        tournamentType: tournament.tournamentType || tournament.tournament_type,
        gameType: tournament.gameType || tournament.game_type,
        maxPlayers: tournament.maxPlayers || tournament.max_players || 0,
        minPlayers: tournament.minPlayers || tournament.min_players || 0,
        currentPlayers: tournament.currentPlayers || tournament.current_players || 0,
        levelDuration: tournament.levelDuration || tournament.level_duration || 0,
        lateRegistration: tournament.lateRegistration || tournament.late_registration || 0,
        registrationStart: tournament.registrationStart || tournament.registration_start,
        registrationEnd: tournament.registrationEnd || tournament.registration_end,
        startTime: tournament.startTime || tournament.start_time,
        enableBreaks: tournament.enableBreaks !== undefined ? tournament.enableBreaks : (tournament.enable_breaks !== undefined ? tournament.enable_breaks : false),
        allowRebuys: tournament.allowRebuys !== undefined ? tournament.allowRebuys : (tournament.allow_rebuys !== undefined ? tournament.allow_rebuys : false),
        satelliteTournament: tournament.satelliteTournament !== undefined ? tournament.satelliteTournament : (tournament.satellite_tournament !== undefined ? tournament.satellite_tournament : false),
        status: tournament.status || 'Scheduled',
        createdAt: tournament.createdAt || tournament.created_at,
        updatedAt: tournament.updatedAt || tournament.updated_at,
        startedAt: tournament.startedAt || tournament.started_at || null,
        completedAt: tournament.completedAt || tournament.completed_at || null,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create tournament API not implemented, using mock data')
        const newTournament = {
          id: Date.now().toString(),
          ...data,
          currentPrizePool: '0',
          currentPlayers: 0,
          status: 'Scheduled',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          startedAt: null,
          completedAt: null,
        }
        mockData.tournaments.push(newTournament)
        return newTournament
      }
      throw error
    }
  },

  /**
   * Update tournament
   */
  async updateTournament(id: string, data: Partial<{
    name: string
    description: string
    tournamentType: 'Freezeout' | 'Rebuy' | 'Satellite'
    gameType: 'TEXAS_HOLDEM' | 'OMAHA' | 'POT_LIMIT_OMAHA' | 'SEVEN_CARD_STUD'
    buyIn: number
    rake: number
    guaranteedPrizePool: number
    maxPlayers: number
    minPlayers: number
    startingChips: number
    levelDuration: number
    lateRegistration: number
    registrationStart: string
    registrationEnd: string
    startTime: string
    enableBreaks: boolean
    allowRebuys: boolean
    satelliteTournament: boolean
  }>): Promise<any> {
    try {
      const tournament = await apiPut<any>(`/admin/tournaments/${id}`, data)
      
      // Transform response - backend returns monetary values as strings (BigInt)
      return {
        ...tournament,
        id: tournament.id,
        name: tournament.name,
        description: tournament.description,
        buyIn: typeof tournament.buyIn === 'string' ? tournament.buyIn : (tournament.buy_in || String(tournament.buyIn || '0')),
        rake: typeof tournament.rake === 'string' ? tournament.rake : String(tournament.rake || '0'),
        guaranteedPrizePool: typeof tournament.guaranteedPrizePool === 'string' ? tournament.guaranteedPrizePool : (tournament.guaranteed_prize_pool || String(tournament.guaranteedPrizePool || '0')),
        currentPrizePool: typeof tournament.currentPrizePool === 'string' ? tournament.currentPrizePool : (tournament.current_prize_pool || String(tournament.currentPrizePool || '0')),
        startingChips: tournament.startingChips || tournament.starting_chips || 0,
        tournamentType: tournament.tournamentType || tournament.tournament_type,
        gameType: tournament.gameType || tournament.game_type,
        maxPlayers: tournament.maxPlayers || tournament.max_players || 0,
        minPlayers: tournament.minPlayers || tournament.min_players || 0,
        currentPlayers: tournament.currentPlayers || tournament.current_players || 0,
        levelDuration: tournament.levelDuration || tournament.level_duration || 0,
        lateRegistration: tournament.lateRegistration || tournament.late_registration || 0,
        registrationStart: tournament.registrationStart || tournament.registration_start,
        registrationEnd: tournament.registrationEnd || tournament.registration_end,
        startTime: tournament.startTime || tournament.start_time,
        enableBreaks: tournament.enableBreaks !== undefined ? tournament.enableBreaks : (tournament.enable_breaks !== undefined ? tournament.enable_breaks : false),
        allowRebuys: tournament.allowRebuys !== undefined ? tournament.allowRebuys : (tournament.allow_rebuys !== undefined ? tournament.allow_rebuys : false),
        satelliteTournament: tournament.satelliteTournament !== undefined ? tournament.satelliteTournament : (tournament.satellite_tournament !== undefined ? tournament.satellite_tournament : false),
        status: tournament.status,
        createdAt: tournament.createdAt || tournament.created_at,
        updatedAt: tournament.updatedAt || tournament.updated_at,
        startedAt: tournament.startedAt || tournament.started_at || null,
        completedAt: tournament.completedAt || tournament.completed_at || null,
      }
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update tournament API not implemented, using mock data')
        const tournament = mockData.tournaments.find(t => t.id === id)
        if (tournament) {
          Object.assign(tournament, data, { updatedAt: new Date().toISOString() })
          return tournament
        }
        throw new Error('Tournament not found')
      }
      throw error
    }
  },

  /**
   * Delete tournament
   */
  async deleteTournament(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/tournaments/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete tournament API not implemented, using mock response')
        const index = mockData.tournaments.findIndex(t => t.id === id)
        if (index !== -1) {
          mockData.tournaments.splice(index, 1)
        }
        return { success: true, message: 'Tournament deleted successfully' }
      }
      throw error
    }
  },

  /**
   * Get tournament registrations
   */
  async getTournamentRegistrations(id: string): Promise<any[]> {
    try {
      const registrations = await apiGet<any[]>(`/admin/tournaments/${id}/registrations`)
      
      // Transform API response - monetary values are strings (BigInt)
      return registrations.map((reg: any) => ({
        id: reg.id,
        tournamentId: reg.tournamentId || reg.tournament_id,
        userId: reg.userId || reg.user_id,
        playerName: reg.playerName || reg.player_name,
        buyInPaid: typeof reg.buyInPaid === 'string' ? reg.buyInPaid : (reg.buy_in_paid || String(reg.buyInPaid || '0')),
        chips: reg.chips || 0,
        position: reg.position || null,
        status: reg.status,
        registeredAt: reg.registeredAt || reg.registered_at,
        checkedInAt: reg.checkedInAt || reg.checked_in_at || null,
        eliminatedAt: reg.eliminatedAt || reg.eliminated_at || null,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Tournament registrations API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  // ========== Dashboard Summary API (MOCK DATA) ==========

  /**
   * Get dashboard summary
   */
  async getDashboardSummary(): Promise<{
    activeTables: number
    onlinePlayers: number
    totalStaff: number
    dailyRevenue: string
    pendingCreditRequests: number
    pendingKycRequests: number
  }> {
    try {
      return apiGet<{
        activeTables: number
        onlinePlayers: number
        totalStaff: number
        dailyRevenue: string
        pendingCreditRequests: number
        pendingKycRequests: number
      }>('/admin/reports/dashboard/summary')
    } catch (error: any) {
      if (error.is404) {
        console.warn('Dashboard summary API not implemented, using mock data')
        return {
          activeTables: mockData.tables.filter(t => t.status === 'OPEN').length,
          onlinePlayers: 5,
          totalStaff: 10,
          dailyRevenue: '5000000', // 50,000.00 in cents
          pendingCreditRequests: mockData.creditRequests.filter(r => r.status === 'PENDING').length,
          pendingKycRequests: mockData.kycRequests.filter(r => r.status === 'PENDING').length,
        }
      }
      throw error
    }
  },

  // ========== F&B Portal APIs (IMPLEMENTED) ==========

  /**
   * List menu items
   */
  async listMenuItems(params?: {
    category?: string
    is_active?: boolean
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.category) queryParams.append('category', params.category)
      if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active))
      
      const query = queryParams.toString()
      const items = await apiGet<any[]>(`/admin/fnb/menu-items${query ? `?${query}` : ''}`)
      
      // Transform API response - backend returns price as string (BigInt)
      return items.map((item: any) => ({
        ...item,
        id: item.id,
        name: item.name,
        description: item.description || null,
        category: item.category,
        price: typeof item.price === 'string' ? item.price : String(item.price || '0'),
        quantity: item.quantity || 0,
        imageUrl: item.imageUrl || item.image_url || null,
        isActive: item.isActive !== undefined ? item.isActive : item.is_active,
        createdAt: item.createdAt || item.created_at,
        updatedAt: item.updatedAt || item.updated_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Menu items API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Create menu item
   */
  async createMenuItem(data: {
    name: string
    description?: string
    category: string
    price: number
    quantity: number
    imageUrl?: string
    isActive?: boolean
  }): Promise<any> {
    try {
      return apiPost<any>('/admin/fnb/menu-items', data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create menu item API not implemented, using mock response')
        return {
          id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      }
      throw error
    }
  },

  /**
   * Update menu item
   */
  async updateMenuItem(id: string, data: Partial<{
    name: string
    description: string
    category: string
    price: number
    quantity: number
    imageUrl: string
    isActive: boolean
  }>): Promise<any> {
    try {
      return apiPut<any>(`/admin/fnb/menu-items/${id}`, data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update menu item API not implemented, using mock response')
        return {
          id,
          ...data,
          updatedAt: new Date().toISOString(),
        }
      }
      throw error
    }
  },

  /**
   * Delete menu item
   */
  async deleteMenuItem(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/fnb/menu-items/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete menu item API not implemented, using mock response')
        return { success: true, message: 'Menu item deleted successfully' }
      }
      throw error
    }
  },

  /**
   * List advertisements
   */
  async listAdvertisements(params?: {
    is_active?: boolean
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active))
      
      const query = queryParams.toString()
      return apiGet<any[]>(`/admin/fnb/advertisements${query ? `?${query}` : ''}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Advertisements API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Create advertisement
   */
  async createAdvertisement(data: {
    title: string
    description?: string
    imageUrl: string
    isActive?: boolean
    discountPercentage?: number
    validFrom?: string
    validUntil?: string
  }): Promise<any> {
    try {
      return apiPost<any>('/admin/fnb/advertisements', data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Create advertisement API not implemented, using mock response')
        return {
          id: Date.now().toString(),
          ...data,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      }
      throw error
    }
  },

  /**
   * Update advertisement
   */
  async updateAdvertisement(id: string, data: Partial<{
    title: string
    description: string
    imageUrl: string
    isActive: boolean
    discountPercentage: number
    validFrom: string
    validUntil: string
  }>): Promise<any> {
    try {
      return apiPut<any>(`/admin/fnb/advertisements/${id}`, data)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update advertisement API not implemented, using mock response')
        return {
          id,
          ...data,
          updatedAt: new Date().toISOString(),
        }
      }
      throw error
    }
  },

  /**
   * Delete advertisement
   */
  async deleteAdvertisement(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/fnb/advertisements/${id}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Delete advertisement API not implemented, using mock response')
        return { success: true, message: 'Advertisement deleted successfully' }
      }
      throw error
    }
  },

  /**
   * List F&B orders
   */
  async listFnbOrders(params?: {
    status?: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'
    user_id?: string
    table_id?: string
    date?: string
    limit?: number
    offset?: number
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.user_id) queryParams.append('user_id', params.user_id)
      if (params?.table_id) queryParams.append('table_id', params.table_id)
      if (params?.date) queryParams.append('date', params.date)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const orders = await apiGet<any[]>(`/admin/fnb/orders${query ? `?${query}` : ''}`)
      
      // Transform API response - backend returns monetary values as strings (BigInt)
      return orders.map((order: any) => ({
        ...order,
        id: order.id,
        userId: order.userId || order.user_id,
        playerName: order.playerName || order.player_name,
        tableId: order.tableId || order.table_id || null,
        tableName: order.tableName || order.table_name || null,
        items: (order.items || []).map((item: any) => ({
          menuItemId: item.menuItemId || item.menu_item_id,
          menuItemName: item.menuItemName || item.menu_item_name,
          quantity: item.quantity || 0,
          price: typeof item.price === 'string' ? item.price : String(item.price || '0'),
        })),
        subtotal: typeof order.subtotal === 'string' ? order.subtotal : String(order.subtotal || '0'),
        tax: typeof order.tax === 'string' ? order.tax : String(order.tax || '0'),
        total: typeof order.total === 'string' ? order.total : String(order.total || '0'),
        status: order.status,
        deliveryLocation: order.deliveryLocation || order.delivery_location || null,
        createdAt: order.createdAt || order.created_at,
        updatedAt: order.updatedAt || order.updated_at,
        completedAt: order.completedAt || order.completed_at || null,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('F&B orders API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Update order status
   */
  async updateFnbOrderStatus(id: string, status: 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'): Promise<{ success: boolean; message: string; order?: any }> {
    try {
      return apiPut<{ success: boolean; message: string; order?: any }>(`/admin/fnb/orders/${id}/status`, { status })
    } catch (error: any) {
      if (error.is404) {
        console.warn('Update order status API not implemented, using mock response')
        return {
          success: true,
          message: 'Order status updated successfully',
          order: { id, status, updatedAt: new Date().toISOString() },
        }
      }
      throw error
    }
  },

  /**
   * Get order statistics
   */
  async getFnbOrderStats(date?: string): Promise<{
    totalOrdersToday: number
    revenueToday: string
    inProgress: number
    completed: number
    pending: number
  }> {
    try {
    const query = date ? `?date=${date}` : ''
      return apiGet<{
        totalOrdersToday: number
        revenueToday: string
        inProgress: number
        completed: number
        pending: number
      }>(`/admin/fnb/orders/stats${query}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Order stats API not implemented, using mock data')
        return {
          totalOrdersToday: 0,
          revenueToday: '0',
          inProgress: 0,
          completed: 0,
          pending: 0,
        }
      }
      throw error
    }
  },

  // ========== Player Accounts & Transactions APIs (IMPLEMENTED) ==========

  /**
   * Get player accounts
   */
  async getPlayerAccounts(playerId: string): Promise<PlayerAccount[]> {
    try {
      const accounts = await apiGet<any[]>(`/admin/players/${playerId}/accounts`)
      
      // Transform API response to match PlayerAccount interface
      // Backend returns balance as string (BigInt)
      return accounts.map((acc: any) => ({
        id: acc.id,
        playerUserId: acc.userId || acc.user_id || playerId,
        type: acc.accountType === 'wallet' ? 'REAL' : acc.accountType === 'credit' ? 'CREDIT' : acc.accountType === 'bonus' ? 'BONUS' : 'REAL',
        balanceCents: typeof acc.balance === 'string' ? acc.balance : String(acc.balance || '0'),
        createdAt: acc.createdAt || acc.created_at || new Date().toISOString(),
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Player accounts API not implemented, using mock data')
        return [
          { id: '1', playerUserId: playerId, type: 'REAL', balanceCents: '100000', createdAt: new Date().toISOString() },
          { id: '2', playerUserId: playerId, type: 'CREDIT', balanceCents: '50000', createdAt: new Date().toISOString() },
        ]
      }
      throw error
    }
  },

  /**
   * Get player transactions
   */
  async getPlayerTransactions(playerId: string, params?: GetTransactionsParams & {
    transaction_type?: string
    from?: string
    to?: string
  }): Promise<TransactionsResponse> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.append('limit', String(params.limit))
    if (params?.cursor) queryParams.append('cursor', params.cursor)
      if (params?.transaction_type) queryParams.append('transaction_type', params.transaction_type)
      if (params?.from) queryParams.append('from', params.from)
      if (params?.to) queryParams.append('to', params.to)
    
    const query = queryParams.toString()
    return apiGet<TransactionsResponse>(`/admin/players/${playerId}/transactions${query ? `?${query}` : ''}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Player transactions API not implemented, using mock data')
        return {
          transactions: [],
          nextCursor: null,
          hasMore: false,
        }
      }
      throw error
    }
  },

  // ========== Table Ledger APIs (IMPLEMENTED) ==========

  /**
   * Get table ledger
   */
  async getTableLedger(tableId: string, params?: GetTableLedgerParams & {
    transaction_type?: 'buy_in' | 'cash_out' | 'rake' | 'tip'
    limit?: number
  }): Promise<TableLedgerEntry[]> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.from) queryParams.append('from', params.from)
    if (params?.to) queryParams.append('to', params.to)
      if (params?.transaction_type) queryParams.append('transaction_type', params.transaction_type)
      if (params?.limit) queryParams.append('limit', String(params.limit))
    
    const query = queryParams.toString()
      const entries = await apiGet<any[]>(`/admin/tables/${tableId}/ledger${query ? `?${query}` : ''}`)
      
      // Transform API response to match TableLedgerEntry interface
      // Backend returns amount as string (BigInt)
      return entries.map((entry: any) => ({
        id: entry.id,
        tableId: entry.tableId || entry.table_id || tableId,
        userId: entry.userId || entry.user_id || null,
        playerName: entry.playerName || entry.player_name || 'Unknown',
        transactionType: entry.transactionType || entry.transaction_type,
        amountCents: typeof entry.amount === 'string' ? entry.amount : String(entry.amount || '0'),
        seatNumber: entry.seatNumber || entry.seat_number || null,
        description: entry.description || '',
        createdAt: entry.createdAt || entry.created_at || new Date().toISOString(),
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Table ledger API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  // ========== Dealer Management APIs (IMPLEMENTED) ==========

  /**
   * List dealers
   */
  async listDealers(params?: {
    table_id?: string
    is_active?: boolean
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.table_id) queryParams.append('table_id', params.table_id)
      if (params?.is_active !== undefined) queryParams.append('is_active', String(params.is_active))
      
      const query = queryParams.toString()
      const dealers = await apiGet<any[]>(`/admin/dealers${query ? `?${query}` : ''}`)
      
      // Transform API response - backend returns dailyTips as string (BigInt)
      return dealers.map((dealer: any) => ({
        ...dealer,
        id: dealer.id,
        fullName: dealer.fullName || dealer.full_name,
        email: dealer.email,
        phone: dealer.phone || null,
        isActive: dealer.isActive !== undefined ? dealer.isActive : dealer.is_active,
        currentTableId: dealer.currentTableId || dealer.current_table_id || null,
        currentTableName: dealer.currentTableName || dealer.current_table_name || null,
        dailyTips: typeof dealer.dailyTips === 'string' ? dealer.dailyTips : String(dealer.dailyTips || '0'),
        createdAt: dealer.createdAt || dealer.created_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Dealers API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Get dealer tips
   */
  async getDealerTips(dealerId: string, params?: {
    date?: string
    from?: string
    to?: string
  }): Promise<any[]> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.date) queryParams.append('date', params.date)
      if (params?.from) queryParams.append('from', params.from)
      if (params?.to) queryParams.append('to', params.to)
      
      const query = queryParams.toString()
      const tips = await apiGet<any[]>(`/admin/dealers/${dealerId}/tips${query ? `?${query}` : ''}`)
      
      // Transform API response - backend returns amount as string (BigInt)
      return tips.map((tip: any) => ({
        ...tip,
        id: tip.id,
        dealerId: tip.dealerId || tip.dealer_id || dealerId,
        tableId: tip.tableId || tip.table_id || null,
        tableName: tip.tableName || tip.table_name || null,
        amount: typeof tip.amount === 'string' ? tip.amount : String(tip.amount || '0'),
        tipDate: tip.tipDate || tip.tip_date,
        source: tip.source || null,
        playerId: tip.playerId || tip.player_id || null,
        playerName: tip.playerName || tip.player_name || null,
        createdAt: tip.createdAt || tip.created_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Dealer tips API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Get dealer assignments
   */
  async getDealerAssignments(dealerId: string): Promise<any[]> {
    try {
      return apiGet<any[]>(`/admin/dealers/${dealerId}/assignments`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Dealer assignments API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  // ========== Reports APIs (IMPLEMENTED) ==========

  /**
   * Get daily cashier report
   */
  async getCashierDailyReport(date?: string): Promise<CashierDailyReport> {
    try {
      const query = date ? `?date=${date}` : ''
      const report = await apiGet<any>(`/admin/reports/cashier-daily${query}`)
      
      // Transform API response to match CashierDailyReport interface
      // Backend returns all monetary values as strings (BigInt)
      return {
        date: report.date || date || new Date().toISOString().split('T')[0],
        totalDepositsCents: typeof report.totalDeposits === 'string' ? report.totalDeposits : (report.total_deposits || String(report.totalDeposits || '0')),
        totalWithdrawalsCents: typeof report.totalWithdrawals === 'string' ? report.totalWithdrawals : (report.total_withdrawals || String(report.totalWithdrawals || '0')),
        totalBuyinsCents: typeof report.totalBuyIns === 'string' ? report.totalBuyIns : (report.total_buy_ins || String(report.totalBuyIns || '0')),
        totalCashoutsCents: typeof report.totalCashOuts === 'string' ? report.totalCashOuts : (report.total_cash_outs || String(report.totalCashOuts || '0')),
        totalRakeCents: typeof report.totalRake === 'string' ? report.totalRake : (report.total_rake || String(report.totalRake || '0')),
        totalTipsCents: typeof report.totalTips === 'string' ? report.totalTips : (report.total_tips || String(report.totalTips || '0')),
        transactionCount: report.transactionCount || report.transaction_count || 0,
        netRevenue: typeof report.netRevenue === 'string' ? report.netRevenue : (report.net_revenue || String(report.netRevenue || '0')),
      }
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Cashier daily report API not available, using empty data')
        return {
          date: date || new Date().toISOString().split('T')[0],
          totalDepositsCents: '0',
          totalWithdrawalsCents: '0',
          totalBuyinsCents: '0',
          totalCashoutsCents: '0',
          totalRakeCents: '0',
          totalTipsCents: '0',
          transactionCount: 0,
          netRevenue: '0',
        }
      }
      throw error
    }
  },

  /**
   * Get revenue report
   */
  async getRevenueReport(from: string, to: string): Promise<{
    from: string
    to: string
    totalRevenue: string
    totalRake: string
    totalBuyIns: string
    totalCashOuts: string
    dailyBreakdown: Array<{
      date: string
      revenue: string
      rake: string
      buyIns: string
      cashOuts: string
    }>
  }> {
    try {
      return apiGet<{
        from: string
        to: string
        totalRevenue: string
        totalRake: string
        totalBuyIns: string
        totalCashOuts: string
        dailyBreakdown: Array<{
          date: string
          revenue: string
          rake: string
          buyIns: string
          cashOuts: string
        }>
      }>(`/admin/reports/revenue?from=${from}&to=${to}`)
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Revenue report API not available, using empty data')
        return {
          from,
          to,
          totalRevenue: '0',
          totalRake: '0',
          totalBuyIns: '0',
          totalCashOuts: '0',
          dailyBreakdown: [],
        }
      }
      throw error
    }
  },

  /**
   * Get player activity report
   */
  async getPlayerActivityReport(from: string, to: string): Promise<{
    from: string
    to: string
    totalPlayers: number
    activePlayers: number
    newPlayers: number
    totalGameRequests: number
    playerBreakdown: Array<{
      playerId: string
      playerName: string
      gamesPlayed: number
      totalBuyIn: string
      totalCashOut: string
      netResult: string
    }>
  }> {
    try {
      return apiGet<{
        from: string
        to: string
        totalPlayers: number
        activePlayers: number
        newPlayers: number
        totalGameRequests: number
        playerBreakdown: Array<{
          playerId: string
          playerName: string
          gamesPlayed: number
          totalBuyIn: string
          totalCashOut: string
          netResult: string
        }>
      }>(`/admin/reports/players?from=${from}&to=${to}`)
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Player activity report API not available, using empty data')
        return {
          from,
          to,
          totalPlayers: 0,
          activePlayers: 0,
          newPlayers: 0,
          totalGameRequests: 0,
          playerBreakdown: [],
        }
      }
      throw error
    }
  },

  /**
   * Get table performance report
   */
  async getTablePerformanceReport(from: string, to: string, tableId?: string): Promise<{
    from: string
    to: string
    tableBreakdown: Array<{
      tableId: string
      tableName: string
      totalRake: string
      totalBuyIns: string
      totalCashOuts: string
      gamesPlayed: number
      averagePlayers: number
      hoursActive: number
    }>
  }> {
    try {
      const queryParams = new URLSearchParams({ from, to })
      if (tableId) queryParams.append('table_id', tableId)
      
      const query = queryParams.toString()
      return apiGet<{
        from: string
        to: string
        tableBreakdown: Array<{
          tableId: string
          tableName: string
          totalRake: string
          totalBuyIns: string
          totalCashOuts: string
          gamesPlayed: number
          averagePlayers: number
          hoursActive: number
        }>
      }>(`/admin/reports/tables?${query}`)
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Table performance report API not available, using empty data')
        return {
          from,
          to,
          tableBreakdown: [],
        }
      }
      throw error
    }
  },

  /**
   * Get tournament report
   */
  async getTournamentReport(from: string, to: string): Promise<{
    from: string
    to: string
    totalTournaments: number
    completedTournaments: number
    totalPrizePool: string
    totalRake: string
    tournamentBreakdown: Array<{
      tournamentId: string
      tournamentName: string
      players: number
      prizePool: string
      rake: string
      status: string
    }>
  }> {
    try {
      return apiGet<{
        from: string
        to: string
        totalTournaments: number
        completedTournaments: number
        totalPrizePool: string
        totalRake: string
        tournamentBreakdown: Array<{
          tournamentId: string
          tournamentName: string
          players: number
          prizePool: string
          rake: string
          status: string
        }>
      }>(`/admin/reports/tournaments?from=${from}&to=${to}`)
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Tournament report API not available, using empty data')
        return {
          from,
          to,
          totalTournaments: 0,
          completedTournaments: 0,
          totalPrizePool: '0',
          totalRake: '0',
          tournamentBreakdown: [],
        }
      }
      throw error
    }
  },

  /**
   * Get attendance logs
   */
  async getAttendanceLogs(params?: GetAttendanceParams): Promise<AttendanceLog[]> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.staff_id) queryParams.append('staff_id', params.staff_id)
    if (params?.date) queryParams.append('date', params.date)
    
    const query = queryParams.toString()
    return apiGet<AttendanceLog[]>(`/admin/attendance${query ? `?${query}` : ''}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Attendance logs API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  /**
   * Get expenses report
   */
  async getExpensesReport(from: string, to: string, category?: string): Promise<Expense[]> {
    try {
      const queryParams = new URLSearchParams({ from, to })
      if (category) queryParams.append('category', category)
    
    const query = queryParams.toString()
      const expenses = await apiGet<any[]>(`/admin/reports/expenses?${query}`)
      
      // Transform API response to match Expense interface
      // Backend returns amount as string (BigInt)
      return expenses.map((exp: any) => ({
        id: exp.id,
        createdBy: exp.createdBy || exp.created_by,
        creatorName: exp.creatorName || exp.creator_name || 'Unknown',
        amountCents: typeof exp.amount === 'string' ? exp.amount : String(exp.amount || '0'),
        category: exp.category || 'Other',
        description: exp.description || '',
        receiptUrl: exp.receiptUrl || exp.receipt_url || null,
        expenseDate: exp.expenseDate || exp.expense_date || new Date().toISOString().split('T')[0],
        createdAt: exp.createdAt || exp.created_at || new Date().toISOString(),
      }))
    } catch (error: any) {
      if (error.is404 || error.is500) {
        console.warn('Expenses report API not available, using empty data')
        return []
      }
      throw error
    }
  },

  /**
   * Get expenses (alias for backward compatibility)
   */
  async getExpenses(params?: GetExpensesParams): Promise<Expense[]> {
    if (!params?.from || !params?.to) {
      console.warn('getExpenses requires from and to dates')
      return []
    }
    return this.getExpensesReport(params.from, params.to, params.category)
  },

  /**
   * Get audit logs
   */
  async getAuditLogs(params?: GetAuditLogsParams & {
    entity_id?: string
    action?: string
  }): Promise<AuditLog[]> {
    try {
    const queryParams = new URLSearchParams()
    if (params?.entity) queryParams.append('entity', params.entity)
      if (params?.entity_id) queryParams.append('entity_id', params.entity_id)
    if (params?.actor_id) queryParams.append('actor_id', params.actor_id)
      if (params?.action) queryParams.append('action', params.action)
    if (params?.from) queryParams.append('from', params.from)
    if (params?.to) queryParams.append('to', params.to)
    if (params?.limit) queryParams.append('limit', String(params.limit))
    
    const query = queryParams.toString()
      const logs = await apiGet<any[]>(`/admin/reports/audit-logs${query ? `?${query}` : ''}`)
      
      // Transform API response to match AuditLog interface
      return logs.map((log: any) => ({
        id: log.id,
        actorId: log.actorId || log.actor_id,
        actorName: log.actorName || log.actor_name || 'Unknown',
        entityType: log.entityType || log.entity_type || 'Unknown',
        entityId: log.entityId || log.entity_id,
        action: log.action || 'UNKNOWN',
        description: log.description || '',
        oldValues: log.oldValues || log.old_values || null,
        newValues: log.newValues || log.new_values || null,
        ipAddress: log.ipAddress || log.ip_address || null,
        userAgent: log.userAgent || log.user_agent || null,
        createdAt: log.createdAt || log.created_at || new Date().toISOString(),
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Audit logs API not implemented, using mock data')
        return []
      }
      throw error
    }
  },

  // ========== Push Notifications APIs (IMPLEMENTED) ==========

  /**
   * List push notifications
   */
  async listNotifications(params?: {
    status?: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled'
    sent_by?: string
    from?: string
    to?: string
    limit?: number
    offset?: number
  }): Promise<Array<{
    id: string
    title: string
    message: string
    mediaUrl: string | null
    audienceType: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds: string[] | null
    totalRecipients: number
    deliveredCount: number
    failedCount: number
    openedCount: number
    status: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled'
    sentBy: {
      id: string
      email: string
      fullName: string
    }
    scheduledAt: string | null
    sentAt: string | null
    createdAt: string
    updatedAt: string
  }>> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.sent_by) queryParams.append('sent_by', params.sent_by)
      if (params?.from) queryParams.append('from', params.from)
      if (params?.to) queryParams.append('to', params.to)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const notifications = await apiGet<any[]>(`/admin/notifications${query ? `?${query}` : ''}`)
      
      // Transform API response
      return notifications.map((notif: any) => ({
        id: notif.id,
        title: notif.title,
        message: notif.message,
        mediaUrl: notif.mediaUrl || notif.media_url || null,
        audienceType: notif.audienceType || notif.audience_type || 'all',
        targetUserIds: notif.targetUserIds || notif.target_user_ids || null,
        totalRecipients: notif.totalRecipients || notif.total_recipients || 0,
        deliveredCount: notif.deliveredCount || notif.delivered_count || 0,
        failedCount: notif.failedCount || notif.failed_count || 0,
        openedCount: notif.openedCount || notif.opened_count || 0,
        status: notif.status || 'pending',
        sentBy: notif.sentBy || notif.sent_by || { id: '', email: '', fullName: 'Unknown' },
        scheduledAt: notif.scheduledAt || notif.scheduled_at || null,
        sentAt: notif.sentAt || notif.sent_at || null,
        createdAt: notif.createdAt || notif.created_at,
        updatedAt: notif.updatedAt || notif.updated_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Notifications API endpoint not found:', `/admin/notifications`)
        // Return empty array but log the error for debugging
        return []
      }
      // Re-throw other errors so they can be handled by the UI
      throw error
    }
  },

  /**
   * Get notification by ID
   */
  async getNotification(id: string): Promise<{
    id: string
    title: string
    message: string
    mediaUrl: string | null
    audienceType: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds: string[] | null
    totalRecipients: number
    deliveredCount: number
    failedCount: number
    openedCount: number
    status: 'pending' | 'sending' | 'sent' | 'failed' | 'cancelled'
    sentBy: {
      id: string
      email: string
      fullName: string
    }
    scheduledAt: string | null
    sentAt: string | null
    createdAt: string
    updatedAt: string
  }> {
    try {
      const notif = await apiGet<any>(`/admin/notifications/${id}`)
      
      return {
        id: notif.id,
        title: notif.title,
        message: notif.message,
        mediaUrl: notif.mediaUrl || notif.media_url || null,
        audienceType: notif.audienceType || notif.audience_type || 'all',
        targetUserIds: notif.targetUserIds || notif.target_user_ids || null,
        totalRecipients: notif.totalRecipients || notif.total_recipients || 0,
        deliveredCount: notif.deliveredCount || notif.delivered_count || 0,
        failedCount: notif.failedCount || notif.failed_count || 0,
        openedCount: notif.openedCount || notif.opened_count || 0,
        status: notif.status || 'pending',
        sentBy: notif.sentBy || notif.sent_by || { id: '', email: '', fullName: 'Unknown' },
        scheduledAt: notif.scheduledAt || notif.scheduled_at || null,
        sentAt: notif.sentAt || notif.sent_at || null,
        createdAt: notif.createdAt || notif.created_at,
        updatedAt: notif.updatedAt || notif.updated_at,
      }
    } catch (error: any) {
      if (error.is404) {
        throw new Error('Notification not found')
      }
      throw error
    }
  },

  /**
   * Send push notification
   */
  async sendNotification(data: {
    title: string
    message: string
    mediaUrl?: string | null
    audienceType: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds?: string[] | null
    scheduledAt?: string | null
  }): Promise<{
    id: string
    title: string
    message: string
    mediaUrl: string | null
    audienceType: string
    targetUserIds: string[] | null
    totalRecipients: number
    deliveredCount: number
    failedCount: number
    openedCount: number
    status: 'pending' | 'sending'
    sentBy: {
      id: string
      email: string
      fullName: string
    }
    scheduledAt: string | null
    sentAt: string | null
    createdAt: string
    updatedAt: string
  }> {
    try {
      return apiPost<any>('/admin/notifications', data)
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Delete push notification
   */
  async deleteNotification(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/notifications/${id}`)
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Get notification statistics
   */
  async getNotificationStats(params?: {
    from?: string
    to?: string
  }): Promise<{
    totalSent: number
    totalRecipients: number
    totalDelivered: number
    totalFailed: number
    totalOpened: number
    deliveryRate: string
    openRate: string
    availablePlayers: number
  }> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.from) queryParams.append('from', params.from)
      if (params?.to) queryParams.append('to', params.to)
      
      const query = queryParams.toString()
      return apiGet<any>(`/admin/notifications/stats${query ? `?${query}` : ''}`)
    } catch (error: any) {
      if (error.is404) {
        console.warn('Notification stats API not implemented, using empty data')
        return {
          totalSent: 0,
          totalRecipients: 0,
          totalDelivered: 0,
          totalFailed: 0,
          totalOpened: 0,
          deliveryRate: '0.00',
          openRate: '0.00',
          availablePlayers: 0,
        }
      }
      throw error
    }
  },

  // ========== Promotional Offers APIs (IMPLEMENTED) ==========

  /**
   * List promotional offers
   */
  async listOffers(params?: {
    status?: 'active' | 'inactive' | 'expired' | 'draft'
    audience?: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    offer_type?: 'banner' | 'popup' | 'notification' | 'video'
    limit?: number
    offset?: number
  }): Promise<Array<{
    id: string
    title: string
    description: string | null
    offerType: 'banner' | 'popup' | 'notification' | 'video'
    mediaUrl: string | null
    thumbnailUrl: string | null
    audience: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds: string[] | null
    priority: number
    displayOrder: number
    validFrom: string | null
    validUntil: string | null
    status: 'active' | 'inactive' | 'expired' | 'draft'
    viewsCount: number
    clicksCount: number
    actionUrl: string | null
    actionType: string | null
    actionMetadata: any | null
    createdBy: {
      id: string
      email: string
      fullName: string
    }
    createdAt: string
    updatedAt: string
  }>> {
    try {
      const queryParams = new URLSearchParams()
      if (params?.status) queryParams.append('status', params.status)
      if (params?.audience) queryParams.append('audience', params.audience)
      if (params?.offer_type) queryParams.append('offer_type', params.offer_type)
      if (params?.limit) queryParams.append('limit', String(params.limit))
      if (params?.offset) queryParams.append('offset', String(params.offset))
      
      const query = queryParams.toString()
      const offers = await apiGet<any[]>(`/admin/offers${query ? `?${query}` : ''}`)
      
      // Transform API response
      return offers.map((offer: any) => ({
        id: offer.id,
        title: offer.title,
        description: offer.description || null,
        offerType: offer.offerType || offer.offer_type || 'banner',
        mediaUrl: offer.mediaUrl || offer.media_url || null,
        thumbnailUrl: offer.thumbnailUrl || offer.thumbnail_url || null,
        audience: offer.audience || 'all',
        targetUserIds: offer.targetUserIds || offer.target_user_ids || null,
        priority: offer.priority || 10,
        displayOrder: offer.displayOrder || offer.display_order || 0,
        validFrom: offer.validFrom || offer.valid_from || null,
        validUntil: offer.validUntil || offer.valid_until || null,
        status: offer.status || 'draft',
        viewsCount: offer.viewsCount || offer.views_count || 0,
        clicksCount: offer.clicksCount || offer.clicks_count || 0,
        actionUrl: offer.actionUrl || offer.action_url || null,
        actionType: offer.actionType || offer.action_type || null,
        actionMetadata: offer.actionMetadata || offer.action_metadata || null,
        createdBy: offer.createdBy || offer.created_by || { id: '', email: '', fullName: 'Unknown' },
        createdAt: offer.createdAt || offer.created_at,
        updatedAt: offer.updatedAt || offer.updated_at,
      }))
    } catch (error: any) {
      if (error.is404) {
        console.warn('Offers API endpoint not found:', `/admin/offers`)
        // Return empty array but log the error for debugging
        return []
      }
      // Re-throw other errors so they can be handled by the UI
      throw error
    }
  },

  /**
   * Get offer by ID
   */
  async getOffer(id: string): Promise<{
    id: string
    title: string
    description: string | null
    offerType: 'banner' | 'popup' | 'notification' | 'video'
    mediaUrl: string | null
    thumbnailUrl: string | null
    audience: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds: string[] | null
    priority: number
    displayOrder: number
    validFrom: string | null
    validUntil: string | null
    status: 'active' | 'inactive' | 'expired' | 'draft'
    viewsCount: number
    clicksCount: number
    actionUrl: string | null
    actionType: string | null
    actionMetadata: any | null
    createdBy: {
      id: string
      email: string
      fullName: string
    }
    createdAt: string
    updatedAt: string
  }> {
    try {
      const offer = await apiGet<any>(`/admin/offers/${id}`)
      
      return {
        id: offer.id,
        title: offer.title,
        description: offer.description || null,
        offerType: offer.offerType || offer.offer_type || 'banner',
        mediaUrl: offer.mediaUrl || offer.media_url || null,
        thumbnailUrl: offer.thumbnailUrl || offer.thumbnail_url || null,
        audience: offer.audience || 'all',
        targetUserIds: offer.targetUserIds || offer.target_user_ids || null,
        priority: offer.priority || 10,
        displayOrder: offer.displayOrder || offer.display_order || 0,
        validFrom: offer.validFrom || offer.valid_from || null,
        validUntil: offer.validUntil || offer.valid_until || null,
        status: offer.status || 'draft',
        viewsCount: offer.viewsCount || offer.views_count || 0,
        clicksCount: offer.clicksCount || offer.clicks_count || 0,
        actionUrl: offer.actionUrl || offer.action_url || null,
        actionType: offer.actionType || offer.action_type || null,
        actionMetadata: offer.actionMetadata || offer.action_metadata || null,
        createdBy: offer.createdBy || offer.created_by || { id: '', email: '', fullName: 'Unknown' },
        createdAt: offer.createdAt || offer.created_at,
        updatedAt: offer.updatedAt || offer.updated_at,
      }
    } catch (error: any) {
      if (error.is404) {
        throw new Error('Offer not found')
      }
      throw error
    }
  },

  /**
   * Create promotional offer
   */
  async createOffer(data: {
    title: string
    description?: string | null
    offerType: 'banner' | 'popup' | 'notification' | 'video'
    mediaUrl?: string | null
    thumbnailUrl?: string | null
    audience: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds?: string[] | null
    priority?: number
    displayOrder?: number
    validFrom?: string | null
    validUntil?: string | null
    status?: 'active' | 'inactive' | 'draft'
    actionUrl?: string | null
    actionType?: string | null
    actionMetadata?: any | null
  }): Promise<{
    id: string
    title: string
    description: string | null
    offerType: string
    mediaUrl: string | null
    thumbnailUrl: string | null
    audience: string
    targetUserIds: string[] | null
    priority: number
    displayOrder: number
    validFrom: string | null
    validUntil: string | null
    status: 'draft' | 'active' | 'inactive'
    viewsCount: number
    clicksCount: number
    actionUrl: string | null
    actionType: string | null
    actionMetadata: any | null
    createdBy: {
      id: string
      email: string
      fullName: string
    }
    createdAt: string
    updatedAt: string
  }> {
    try {
      return apiPost<any>('/admin/offers', data)
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Update promotional offer
   */
  async updateOffer(id: string, data: {
    title?: string
    description?: string | null
    offerType?: 'banner' | 'popup' | 'notification' | 'video'
    mediaUrl?: string | null
    thumbnailUrl?: string | null
    audience?: 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific'
    targetUserIds?: string[] | null
    priority?: number
    displayOrder?: number
    validFrom?: string | null
    validUntil?: string | null
    status?: 'active' | 'inactive' | 'expired' | 'draft'
    actionUrl?: string | null
    actionType?: string | null
    actionMetadata?: any | null
  }): Promise<{
    id: string
    title: string
    description: string | null
    offerType: string
    mediaUrl: string | null
    thumbnailUrl: string | null
    audience: string
    targetUserIds: string[] | null
    priority: number
    displayOrder: number
    validFrom: string | null
    validUntil: string | null
    status: string
    viewsCount: number
    clicksCount: number
    actionUrl: string | null
    actionType: string | null
    actionMetadata: any | null
    createdBy: {
      id: string
      email: string
      fullName: string
    }
    createdAt: string
    updatedAt: string
  }> {
    try {
      return apiPut<any>(`/admin/offers/${id}`, data)
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Update offer status
   */
  async updateOfferStatus(id: string, status: 'active' | 'inactive'): Promise<{
    id: string
    status: 'active' | 'inactive'
    updatedAt: string
  }> {
    try {
      return apiPut<any>(`/admin/offers/${id}/status`, { status })
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Delete promotional offer
   */
  async deleteOffer(id: string): Promise<{ success: boolean; message: string }> {
    try {
      return apiDelete<{ success: boolean; message: string }>(`/admin/offers/${id}`)
    } catch (error: any) {
      throw error
    }
  },

  /**
   * Upload media for offer
   */
  async uploadOfferMedia(id: string, file: File, type?: 'image' | 'video'): Promise<{
    mediaUrl: string
    thumbnailUrl: string | null
    message: string
  }> {
    try {
      const formData = new FormData()
      formData.append('file', file)
      if (type) {
        formData.append('type', type)
      }

      const accessToken = getAccessToken()
      if (!accessToken) {
        throw new Error('No access token available')
      }

      const response = await fetch(`${API_BASE_URL}/admin/offers/${id}/upload-media`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          // Don't set Content-Type, let browser set it with boundary for FormData
        },
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Upload failed' }))
        const error: any = new Error(errorData.message || `Upload failed: ${response.statusText}`)
        error.statusCode = response.status
        if (response.status === 404) error.is404 = true
        if (response.status === 403) error.is403 = true
        if (response.status === 400) error.is400 = true
        if (response.status === 413) error.is413 = true
        throw error
      }

      return await response.json()
    } catch (error: any) {
      throw error
    }
  },
}
