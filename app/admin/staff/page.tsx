"use client"

import { useState, useEffect } from "react"
import { UserPlus } from "lucide-react"
import { StaffManagementHeader, StaffTable, type StaffMember } from "@/components/staff"
import { dashboardApi } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { 
  FormDialog, 
  DeleteConfirmDialog, 
  LoadingSpinner,
  FormField,
  FormSelect
} from "@/components/common"

// Mock data for when API is not available
const mockStaff: StaffMember[] = [
  { id: '1', full_name: 'Admin User', email: 'admin@pokerroom.com', role: 'admin', is_active: true, last_login_at: new Date().toISOString() },
  { id: '2', full_name: 'Manager User', email: 'manager@pokerroom.com', role: 'manager', is_active: true, last_login_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', full_name: 'Cashier User', email: 'cashier@pokerroom.com', role: 'cashier', is_active: true, last_login_at: new Date(Date.now() - 7200000).toISOString() },
]

function StaffPageContent() {
  const { showToast } = useToast()
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'cashier',
    password: '',
    isActive: true
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchStaff()
  }, [])

  const fetchStaff = async () => {
    setLoading(true)
    try {
      const users = await dashboardApi.listUsers({ active: true })
      // Filter to only staff roles (exclude SUPER_ADMIN and PLAYER)
      const staffRoles = ['ADMIN', 'MANAGER', 'CASHIER', 'GRE', 'HR', 'FNB']
      const staffUsers = users.filter((user: any) => {
        const userRoles = user.roles || (user.role ? [user.role] : [])
        return userRoles.some((role: string) => staffRoles.includes(role))
      })
      
      // Map API response to StaffMember format
      const mappedStaff: StaffMember[] = staffUsers.map((user: any) => {
        // Get the first role from roles array, or fallback to role string
        const userRoles = user.roles || (user.role ? [user.role] : [])
        const primaryRole = userRoles[0] || user.role || 'UNKNOWN'
        
        return {
          id: user.id,
          full_name: `${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || user.email,
          email: user.email,
          phone: user.phone,
          role: primaryRole.toLowerCase(),
          roles: userRoles,
          is_active: user.isActive !== false,
          last_login_at: user.lastLogin || user.lastLoginAt || user.last_login_at,
          createdAt: user.createdAt || user.created_at
        }
      })
      setStaff(mappedStaff)
    } catch (error: any) {
      console.error('Failed to fetch staff:', error)
      // Use mock data on error
      setStaff(mockStaff)
      if (!error.is404) {
        showToast('error', 'Failed to fetch staff. Using mock data.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleAddStaff = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      role: 'cashier',
      password: '',
      isActive: true
    })
    setShowAddDialog(true)
  }

  const handleEdit = (member: StaffMember) => {
    setSelectedStaff(member)
    setFormData({
      fullName: member.full_name || member.fullName || '',
      email: member.email,
      phone: member.phone || '',
      role: (member.role || 'cashier').toLowerCase(),
      password: '',
      isActive: member.is_active !== false
    })
    setShowEditDialog(true)
  }

  const handleDelete = (member: StaffMember) => {
    setSelectedStaff(member)
    setShowDeleteDialog(true)
  }

  const handleSubmit = async (isEdit: boolean) => {
    if (!formData.fullName || !formData.email || (!isEdit && !formData.password)) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    setSubmitting(true)
    try {
      if (isEdit && selectedStaff) {
        // Update staff
        await dashboardApi.updateUser(selectedStaff.id, {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone || undefined,
          role: formData.role.toUpperCase(),
          isActive: formData.isActive
        })
        // Update password if provided
        if (formData.password) {
          await dashboardApi.resetUserPassword(selectedStaff.id, formData.password)
        }
        showToast('success', 'Staff member updated successfully')
        setShowEditDialog(false)
      } else {
        // Create staff
        await dashboardApi.createUser({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          phone: formData.phone || undefined,
          role: formData.role.toUpperCase() as any,
          isActive: formData.isActive
        })
        showToast('success', 'Staff member created successfully')
        setShowAddDialog(false)
      }
      fetchStaff()
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        role: 'cashier',
        password: '',
        isActive: true
      })
    } catch (error: any) {
      console.error('Failed to save staff:', error)
      showToast('error', error.message || 'Failed to save staff member')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedStaff) return

    setSubmitting(true)
    try {
      await dashboardApi.deleteUser(selectedStaff.id)
      showToast('success', 'Staff member deleted successfully')
      setShowDeleteDialog(false)
      fetchStaff()
    } catch (error: any) {
      console.error('Failed to delete staff:', error)
      showToast('error', error.message || 'Failed to delete staff member')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen">
      <StaffManagementHeader
        title="Staff Management"
        description="Manage staff members and their roles"
        actionButton={{
          label: 'Add Staff Member',
          icon: UserPlus,
          onClick: handleAddStaff
        }}
      />

      <main className="p-6">
        {loading ? (
          <LoadingSpinner size="md" className="py-12" />
        ) : (
          <StaffTable
            staff={staff}
            showLastLogin={true}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>

      {/* Add Staff Dialog */}
      <FormDialog
        open={showAddDialog}
        onOpenChange={setShowAddDialog}
        title="Add New Staff Member"
        description="Create a new staff member with role-based access to the system."
        onSubmit={() => handleSubmit(false)}
        submitLabel="Create Staff Member"
        submitVariant="yellow"
        isLoading={submitting}
      >
        <FormField label="Full Name" required>
          <Input
            placeholder="Enter full name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Email" required>
          <Input
            type="email"
            placeholder="Enter email address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Phone Number">
          <Input
            placeholder="Enter phone number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Role" required>
          <FormSelect
            value={formData.role}
            onChange={(value) => setFormData({ ...formData, role: value })}
            options={[
              { value: 'admin', label: 'Admin' },
              { value: 'manager', label: 'Manager' },
              { value: 'cashier', label: 'Cashier' },
              { value: 'gre', label: 'GRE' },
              { value: 'hr', label: 'HR' },
              { value: 'fnb', label: 'FNB' }
            ]}
          />
        </FormField>
        <FormField label="Password" required>
          <Input
            type="password"
            placeholder="Enter password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
      </FormDialog>

      {/* Edit Staff Dialog */}
      <FormDialog
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        title="Edit Staff Member"
        description="Update staff member information and role."
        onSubmit={() => handleSubmit(true)}
        submitLabel="Update Staff Member"
        submitVariant="yellow"
        isLoading={submitting}
      >
        <FormField label="Full Name" required>
          <Input
            placeholder="Enter full name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Email" required>
          <Input
            type="email"
            placeholder="Enter email address"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Phone Number">
          <Input
            placeholder="Enter phone number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <FormField label="Role" required>
          <FormSelect
            value={formData.role}
            onChange={(value) => setFormData({ ...formData, role: value })}
            options={[
              { value: 'admin', label: 'Admin' },
              { value: 'manager', label: 'Manager' },
              { value: 'cashier', label: 'Cashier' },
              { value: 'gre', label: 'GRE' },
              { value: 'hr', label: 'HR' },
              { value: 'fnb', label: 'FNB' }
            ]}
          />
        </FormField>
        <FormField label="New Password (Optional)">
          <Input
            type="password"
            placeholder="Leave blank to keep current password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
          />
        </FormField>
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="edit-isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="w-4 h-4 rounded"
            style={{ accentColor: '#D4AA5A' }}
          />
          <Label htmlFor="edit-isActive" style={{ color: '#F8FAFC' }}>Active</Label>
        </div>
      </FormDialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Staff Member"
        description="Are you sure you want to delete"
        itemName={selectedStaff?.full_name || selectedStaff?.fullName || selectedStaff?.email}
        onConfirm={handleDeleteConfirm}
        isLoading={submitting}
      />
    </div>
  )
}

export default function StaffPage() {
  return (
    <ToastProvider>
      <StaffPageContent />
    </ToastProvider>
  )
}
