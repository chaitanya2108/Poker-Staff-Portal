"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, Edit, X, Eye, CheckCircle, XCircle, LucideIcon } from "lucide-react"

export interface StaffMember {
  id: string
  full_name?: string
  fullName?: string
  email: string
  phone?: string
  role: string
  roles?: string[]
  is_active?: boolean
  isActive?: boolean
  last_login_at?: string
  createdAt?: string
}

interface StaffTableProps {
  staff: StaffMember[]
  showPhone?: boolean
  showLastLogin?: boolean
  showCreatedAt?: boolean
  onEdit?: (staff: StaffMember) => void
  onDelete?: (staff: StaffMember) => void
  onView?: (staff: StaffMember) => void
  onToggleActive?: (staff: StaffMember) => void
}

export function StaffTable({
  staff,
  showPhone = false,
  showLastLogin = true,
  showCreatedAt = false,
  onEdit,
  onDelete,
  onView,
  onToggleActive
}: StaffTableProps) {
  const getRoleColor = (role: string): { bg: string; color: string } => {
    const roleColors: Record<string, { bg: string; color: string }> = {
      'SUPER_ADMIN': { bg: '#D4AA5A', color: '#0B0F12' },
      'super_admin': { bg: '#D4AA5A', color: '#0B0F12' },
      'ADMIN': { bg: '#0F4D35', color: '#F8FAFC' },
      'admin': { bg: '#0F4D35', color: '#F8FAFC' },
      'MANAGER': { bg: '#136E4B', color: '#F8FAFC' },
      'manager': { bg: '#136E4B', color: '#F8FAFC' },
      'CASHIER': { bg: '#10B981', color: '#F8FAFC' },
      'cashier': { bg: '#10B981', color: '#F8FAFC' },
      'GRE': { bg: '#10B981', color: '#F8FAFC' },
      'gre': { bg: '#10B981', color: '#F8FAFC' },
      'HR': { bg: '#10B981', color: '#F8FAFC' },
      'hr': { bg: '#10B981', color: '#F8FAFC' },
      'FNB': { bg: '#10B981', color: '#F8FAFC' },
      'fnb': { bg: '#10B981', color: '#F8FAFC' },
      'dealer': { bg: '#64748B', color: '#F8FAFC' },
    }
    return roleColors[role.toUpperCase()] || roleColors[role] || { bg: '#64748B', color: '#F8FAFC' }
  }

  const getFullName = (member: StaffMember): string => {
    return member.full_name || member.fullName || member.email
  }

  const getRole = (member: StaffMember): string => {
    // Prioritize roles array, then role field
    if (member.roles && Array.isArray(member.roles) && member.roles.length > 0) {
      return member.roles[0]
    }
    if (member.role && member.role !== 'staff' && member.role !== 'UNKNOWN') {
      return member.role
    }
    return 'UNKNOWN'
  }

  const isActive = (member: StaffMember): boolean => {
    return member.is_active !== undefined ? member.is_active : (member.isActive ?? true)
  }

  return (
    <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
      <CardHeader>
        <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
          <Users className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
          Staff Members
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow style={{ borderBottomColor: '#2A2A2A' }}>
                <TableHead style={{ color: '#94A3B8' }}>Name</TableHead>
                <TableHead style={{ color: '#94A3B8' }}>Email</TableHead>
                {showPhone && <TableHead style={{ color: '#94A3B8' }}>Phone</TableHead>}
                <TableHead style={{ color: '#94A3B8' }}>Role</TableHead>
                <TableHead style={{ color: '#94A3B8' }}>Status</TableHead>
                {showLastLogin && <TableHead style={{ color: '#94A3B8' }}>Last Login</TableHead>}
                {showCreatedAt && <TableHead style={{ color: '#94A3B8' }}>Created</TableHead>}
                <TableHead style={{ color: '#94A3B8' }}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {staff.length === 0 ? (
                <TableRow style={{ backgroundColor: '#0B0F12' }}>
                  <TableCell colSpan={7} className="text-center py-8" style={{ color: '#94A3B8' }}>
                    No staff members found
                  </TableCell>
                </TableRow>
              ) : (
                staff.map((member, index) => {
                  const role = getRole(member)
                  const roleColors = getRoleColor(role)
                  const active = isActive(member)

                  return (
                    <TableRow 
                      key={member.id} 
                      style={{ 
                        backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B',
                        borderBottomColor: '#2A2A2A'
                      }}
                    >
                      <TableCell className="font-medium" style={{ color: '#F8FAFC' }}>
                        {getFullName(member)}
                      </TableCell>
                      <TableCell style={{ color: '#94A3B8' }}>{member.email}</TableCell>
                      {showPhone && (
                        <TableCell style={{ color: '#94A3B8' }}>
                          {member.phone || 'Not provided'}
                        </TableCell>
                      )}
                      <TableCell>
                        <span 
                          className="px-2 py-1 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: roleColors.bg,
                            color: roleColors.color
                          }}
                        >
                          {role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span 
                          className="px-2 py-1 rounded-full text-xs"
                          style={{
                            backgroundColor: active ? '#10B981' : '#8A1A1A',
                            color: '#F8FAFC'
                          }}
                        >
                          {active ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      {showLastLogin && (
                        <TableCell style={{ color: '#94A3B8' }}>
                          {member.last_login_at 
                            ? new Date(member.last_login_at).toLocaleString() 
                            : 'Never'}
                        </TableCell>
                      )}
                      {showCreatedAt && (
                        <TableCell style={{ color: '#94A3B8' }}>
                          {member.createdAt 
                            ? new Date(member.createdAt).toLocaleDateString() 
                            : 'N/A'}
                        </TableCell>
                      )}
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          {onView && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="transition-colors"
                              style={{ color: '#D4AA5A' }}
                              onMouseEnter={(e) => e.currentTarget.style.color = '#C9A456'}
                              onMouseLeave={(e) => e.currentTarget.style.color = '#D4AA5A'}
                              onClick={() => onView(member)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          )}
                          {onEdit && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="transition-colors"
                              style={{ color: '#D4AA5A' }}
                              onMouseEnter={(e) => e.currentTarget.style.color = '#C9A456'}
                              onMouseLeave={(e) => e.currentTarget.style.color = '#D4AA5A'}
                              onClick={() => onEdit(member)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                          {onToggleActive && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="transition-colors"
                              style={{ color: active ? '#DC2626' : '#10B981' }}
                              onMouseEnter={(e) => e.currentTarget.style.color = active ? '#B21C1C' : '#136E4B'}
                              onMouseLeave={(e) => e.currentTarget.style.color = active ? '#DC2626' : '#10B981'}
                              onClick={() => onToggleActive(member)}
                            >
                              {active ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                            </Button>
                          )}
                          {onDelete && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="transition-colors"
                              style={{ color: '#DC2626' }}
                              onMouseEnter={(e) => e.currentTarget.style.color = '#B21C1C'}
                              onMouseLeave={(e) => e.currentTarget.style.color = '#DC2626'}
                              onClick={() => onDelete(member)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}

