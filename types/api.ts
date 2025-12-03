// API Request/Response Types

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface RefreshTokenResponse {
  accessToken: string
  refreshToken: string
}

export interface ApiError {
  statusCode: number
  message: string | string[]
  error?: string
}

// JWT Payload structure (decoded from token)
export interface JWTPayload {
  sub: string // user id
  email?: string
  role?: string
  iat?: number // issued at
  exp?: number // expiration
  [key: string]: any // allow other fields
}

