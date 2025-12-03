"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/AuthContext"
import { rolePaths } from "@/lib/auth"
import { LogIn, Crown, Eye, EyeOff, AlertCircle, ChevronDown, ChevronUp, Copy, Check } from "lucide-react"

interface TestUser {
  role: string
  email: string
  password: string
  name: string
  status: string
  description: string
}

const testUsers: TestUser[] = [
  {
    role: "SUPER_ADMIN",
    email: "superadmin@poker.local",
    password: "SuperAdmin!234",
    name: "Super Admin",
    status: "Active",
    description: "Full system access, can manage all aspects of the system"
  },
  {
    role: "ADMIN",
    email: "admin@poker.local",
    password: "Admin123!",
    name: "Admin",
    status: "Active",
    description: "Administrative access to manage system"
  },
  {
    role: "MANAGER",
    email: "manager@poker.local",
    password: "Manager123!",
    name: "Manager",
    status: "Active",
    description: "Management access to oversee operations"
  },
  {
    role: "CASHIER",
    email: "cashier@poker.local",
    password: "Cashier123!",
    name: "Cashier",
    status: "Active",
    description: "Cashier operations, can handle transactions"
  },
  {
    role: "GRE",
    email: "gre@poker.local",
    password: "Gre123!",
    name: "Guest Relations",
    status: "Active",
    description: "Guest relations, can manage waitlists and seating"
  },
  {
    role: "HR",
    email: "hr@poker.local",
    password: "Hr123!",
    name: "Human Resources",
    status: "Active",
    description: "Human resources management"
  },
  {
    role: "FNB",
    email: "fnb@poker.local",
    password: "Fnb123!",
    name: "Food & Beverage",
    status: "Active",
    description: "Food & beverage order management"
  }
]

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showTestUsers, setShowTestUsers] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const { login, user, loading: authLoading, isAuthenticated } = useAuth()
  const router = useRouter()

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      const rolePaths: Record<string, string> = {
        super_admin: "/super-admin/dashboard",
        admin: "/admin/dashboard",
        manager: "/manager/dashboard",
        cashier: "/cashier/dashboard",
        gre: "/gre/dashboard",
        hr: "/hr/dashboard",
        fnb: "/fnb/dashboard"
      }
      const redirectPath = rolePaths[user.role] || "/admin/dashboard"
      router.push(redirectPath)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, isAuthenticated, user])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    // Basic validation
    if (!email.trim() || !password.trim()) {
      setError("Please enter both email and password")
      setLoading(false)
      return
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address")
      setLoading(false)
      return
    }

    // Password length validation
    if (password.length < 6) {
      setError("Password must be at least 6 characters long")
      setLoading(false)
      return
    }

    const result = await login({ email, password })

    if (!result.success) {
      setError(result.error || "Login failed. Please try again.")
      setLoading(false)
    }
    // If successful, the AuthContext will handle the redirect
  }

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleTestUserClick = (user: TestUser) => {
    setEmail(user.email)
    setPassword(user.password)
    setError("")
  }

  // Show loading while checking auth status
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0B0F12 0%, #13161B 50%, #0B0F12 100%)' }}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 animate-spin mx-auto mb-4 rounded-full" style={{ borderColor: '#D4AA5A', borderTopColor: 'transparent' }}></div>
          <p className="text-sm" style={{ color: '#94A3B8' }}>Loading...</p>
        </div>
      </div>
    )
  }

  // Don't render login form if already authenticated (will redirect)
  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, #0B0F12 0%, #13161B 50%, #0B0F12 100%)' }}>
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #0F4D35 0%, transparent 50%), radial-gradient(circle at 80% 80%, #8A1A1A 0%, transparent 50%)' }}></div>
      <Card className="w-full max-w-md relative z-10 shadow-2xl" style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg" style={{ background: 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)' }}>
              <Crown className="w-10 h-10" style={{ color: '#0B0F12' }} />
            </div>
          </div>
          <div>
            <CardTitle className="text-3xl font-bold" style={{ color: '#D4AA5A' }}>
              Poker Room Staff Portal
            </CardTitle>
            <CardDescription className="mt-2" style={{ color: '#94A3B8' }}>
              Sign in to access your dashboard
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="px-4 py-3 rounded-md flex items-center gap-2 shadow-lg" style={{ backgroundColor: '#8A1A1A', borderColor: '#B21C1C', borderWidth: '1px' }}>
                <AlertCircle className="w-4 h-4" style={{ color: '#F8FAFC' }} />
                <span className="text-sm" style={{ color: '#F8FAFC' }}>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" style={{ color: '#F8FAFC' }}>
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="transition-all duration-300"
                style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                disabled={loading}
                autoComplete="email"
                onFocus={(e) => { e.target.style.borderColor = '#D4AA5A'; e.target.style.boxShadow = '0 0 0 3px rgba(212, 170, 90, 0.1)'; }}
                onBlur={(e) => { e.target.style.borderColor = '#2A2A2A'; e.target.style.boxShadow = 'none'; }}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" style={{ color: '#F8FAFC' }}>
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10 transition-all duration-300"
                  style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                  disabled={loading}
                  autoComplete="current-password"
                  minLength={6}
                  onFocus={(e) => { e.target.style.borderColor = '#D4AA5A'; e.target.style.boxShadow = '0 0 0 3px rgba(212, 170, 90, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#2A2A2A'; e.target.style.boxShadow = 'none'; }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
                  style={{ color: '#94A3B8' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#D4AA5A'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
              style={{ background: 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)', color: '#0B0F12' }}
              disabled={loading}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'linear-gradient(135deg, #C9A456 0%, #D4AA5A 100%)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'linear-gradient(135deg, #D4AA5A 0%, #C9A456 100%)'; }}
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTopColor: '#2A2A2A', borderTopWidth: '1px' }}>
            <button
              type="button"
              onClick={() => setShowTestUsers(!showTestUsers)}
              className="w-full flex items-center justify-between p-2 rounded-lg transition-all duration-200 hover:opacity-80"
              style={{ backgroundColor: showTestUsers ? '#0F4D35' : 'transparent' }}
              onMouseEnter={(e) => { if (!showTestUsers) e.currentTarget.style.backgroundColor = '#0B0F12' }}
              onMouseLeave={(e) => { if (!showTestUsers) e.currentTarget.style.backgroundColor = 'transparent' }}
            >
              <p className="text-sm font-medium" style={{ color: '#D4AA5A' }}>Test Credentials</p>
              {showTestUsers ? (
                <ChevronUp className="w-4 h-4" style={{ color: '#D4AA5A' }} />
              ) : (
                <ChevronDown className="w-4 h-4" style={{ color: '#94A3B8' }} />
              )}
            </button>

            {showTestUsers && (
              <div className="mt-4 space-y-3 max-h-96 overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin', scrollbarColor: '#2A2A2A #0B0F12' }}>
                {testUsers.map((user, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-lg cursor-pointer transition-all duration-200"
                    style={{ 
                      backgroundColor: '#0B0F12', 
                      borderColor: '#2A2A2A', 
                      borderWidth: '1px',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#D4AA5A'
                      e.currentTarget.style.backgroundColor = '#13161B'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#2A2A2A'
                      e.currentTarget.style.backgroundColor = '#0B0F12'
                    }}
                    onClick={() => handleTestUserClick(user)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold" style={{ color: '#D4AA5A' }}>
                            {user.role}
                          </span>
                          <span 
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{ backgroundColor: '#10B981', color: '#F8FAFC' }}
                          >
                            {user.status}
                          </span>
                        </div>
                        <p className="text-sm font-medium" style={{ color: '#F8FAFC' }}>
                          {user.name}
                        </p>
                        <p className="text-xs mt-1" style={{ color: '#94A3B8' }}>
                          {user.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs flex-1" style={{ color: '#64748B' }}>Email:</span>
                        <div className="flex items-center gap-1 flex-1">
                          <code className="text-xs flex-1 truncate" style={{ color: '#D4AA5A' }}>
                            {user.email}
                          </code>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCopy(user.email, `email-${index}`)
                            }}
                            className="p-1 rounded transition-colors"
                            style={{ color: copiedField === `email-${index}` ? '#10B981' : '#94A3B8' }}
                            onMouseEnter={(e) => { if (copiedField !== `email-${index}`) e.currentTarget.style.color = '#D4AA5A' }}
                            onMouseLeave={(e) => { if (copiedField !== `email-${index}`) e.currentTarget.style.color = '#94A3B8' }}
                          >
                            {copiedField === `email-${index}` ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs flex-1" style={{ color: '#64748B' }}>Password:</span>
                        <div className="flex items-center gap-1 flex-1">
                          <code className="text-xs flex-1 truncate" style={{ color: '#D4AA5A' }}>
                            {user.password}
                          </code>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCopy(user.password, `password-${index}`)
                            }}
                            className="p-1 rounded transition-colors"
                            style={{ color: copiedField === `password-${index}` ? '#10B981' : '#94A3B8' }}
                            onMouseEnter={(e) => { if (copiedField !== `password-${index}`) e.currentTarget.style.color = '#D4AA5A' }}
                            onMouseLeave={(e) => { if (copiedField !== `password-${index}`) e.currentTarget.style.color = '#94A3B8' }}
                          >
                            {copiedField === `password-${index}` ? (
                              <Check className="w-3 h-3" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
