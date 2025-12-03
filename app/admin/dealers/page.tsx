"use client"

import { useState, useEffect } from "react"
import { Users, UserPlus, RefreshCw, ExternalLink } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { 
  FormDialog, 
  DeleteConfirmDialog, 
  ViewDialog, 
  StatusBadge, 
  ActionButtons, 
  LoadingSpinner, 
  EmptyState,
  FormField 
} from "@/components/common"

// Mock data for dealers
const mockDealers = [
  { id: '1', full_name: 'Sarah New Dealer', is_active: true, current_table: 'quick table', table_id: 'table1', daily_tips: 0 },
  { id: '2', full_name: 'Test Dealer', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '3', full_name: 'Dashboard Test Dealer', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '4', full_name: 'Debug Test Dealer', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '5', full_name: 'Final Test Dealer', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '6', full_name: 'Test Dealer Direct', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '7', full_name: 'Test Dealer Comprehensive', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '8', full_name: 'Test Dealer Debug', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
  { id: '9', full_name: 'Test Dealer Fix', is_active: true, current_table: null, table_id: null, daily_tips: 0 },
]

interface Dealer {
  id: string
  full_name?: string
  fullName?: string
  is_active?: boolean
  current_table?: string | null
  table_id?: string | null
  daily_tips?: number
}

function DealersPageContent() {
  const { showToast } = useToast()
  const [dealers, setDealers] = useState<Dealer[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showAssignDialog, setShowAssignDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedDealer, setSelectedDealer] = useState<Dealer | null>(null)
  const [tables, setTables] = useState<any[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [dealerForm, setDealerForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    isActive: true
  })

  useEffect(() => {
    fetchDealers()
    fetchTables()
  }, [])

  const fetchDealers = async () => {
    setLoading(true)
    // Simulate loading
    setTimeout(() => {
      setDealers(mockDealers)
      setLoading(false)
    }, 500)
  }

  const fetchTables = async () => {
    // Mock tables
    setTables([
      { id: '1', name: 'Table 1', gameType: 'TEXAS_HOLDEM', stakes: '25/50', status: 'OPEN' },
      { id: '2', name: 'Table 2', gameType: 'POT_LIMIT_OMAHA', stakes: '50/100', status: 'OPEN' },
      { id: '3', name: 'Table 3', gameType: 'TEXAS_HOLDEM', stakes: '100/200', status: 'OPEN' },
    ])
  }

  const handleAddDealer = () => {
    setDealerForm({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      isActive: true
    })
    setShowAddDialog(true)
  }

  const handleEditDealer = (dealer: Dealer) => {
    setDealerForm({
      fullName: dealer.full_name || dealer.fullName || '',
      email: '',
      phone: '',
      password: '',
      isActive: dealer.is_active !== false
    })
    setSelectedDealer(dealer)
    setShowEditDialog(true)
  }

  const handleViewDealer = (dealer: Dealer) => {
    setSelectedDealer(dealer)
    setShowViewDialog(true)
  }

  const handleAssignDealer = (dealer: Dealer) => {
    setSelectedDealer(dealer)
    setShowAssignDialog(true)
  }

  const handleDeleteDealer = (dealer: Dealer) => {
    setSelectedDealer(dealer)
    setShowDeleteDialog(true)
  }

  const handleSubmit = async (isEdit: boolean) => {
    if (!dealerForm.fullName || !dealerForm.email || (!isEdit && !dealerForm.password)) {
      showToast('error', 'Please fill in all required fields')
      return
    }

    setSubmitting(true)
    setTimeout(() => {
      if (isEdit && selectedDealer) {
        setDealers(dealers.map(d => 
          d.id === selectedDealer.id ? {
            ...d,
            full_name: dealerForm.fullName,
            is_active: dealerForm.isActive
          } : d
        ))
        showToast('success', 'Dealer updated successfully')
        setShowEditDialog(false)
      } else {
        const newDealer: Dealer = {
          id: String(Date.now()),
          full_name: dealerForm.fullName,
          is_active: dealerForm.isActive,
          current_table: null,
          table_id: null,
          daily_tips: 0
        }
        setDealers([...dealers, newDealer])
        showToast('success', 'Dealer created successfully')
        setShowAddDialog(false)
      }
      setDealerForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        isActive: true
      })
      setSubmitting(false)
    }, 500)
  }

  const handleAssignTable = async (tableId: string) => {
    if (!selectedDealer) return

    setSubmitting(true)
    setTimeout(() => {
      const selectedTable = tables.find(t => t.id === tableId)
      setDealers(dealers.map(d => 
        d.id === selectedDealer.id ? {
          ...d,
          current_table: selectedTable?.name || `Table ${tableId}`,
          table_id: tableId
        } : d
      ))
      showToast('success', 'Dealer assigned to table successfully')
      setShowAssignDialog(false)
      setSubmitting(false)
    }, 300)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedDealer) return

    setSubmitting(true)
    setTimeout(() => {
      setDealers(dealers.filter(d => d.id !== selectedDealer.id))
      showToast('success', 'Dealer deleted successfully')
      setShowDeleteDialog(false)
      setSubmitting(false)
    }, 300)
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="Dealer Management"
        description="Manage dealers and their table assignments"
        actionButton={{
          label: 'Add Dealer',
          icon: UserPlus,
          onClick: handleAddDealer
        }}
      />

      <main className="p-6">
        {/* Dealers Table */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <CardContent className="p-0">
            {loading ? (
              <LoadingSpinner size="md" className="py-12" />
            ) : dealers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No dealers found"
                description="Get started by adding a new dealer"
                action={{
                  label: "Add Dealer",
                  onClick: handleAddDealer
                }}
              />
            ) : (
              <div className="overflow-x-auto">
                <TableComponent>
                  <TableHeader>
                    <TableRow style={{ borderBottomColor: '#2A2A2A' }}>
                      <TableHead style={{ color: '#94A3B8' }}>Name</TableHead>
                      <TableHead style={{ color: '#94A3B8' }}>Current Table</TableHead>
                      <TableHead style={{ color: '#94A3B8' }}>Daily Tips</TableHead>
                      <TableHead style={{ color: '#94A3B8' }}>Status</TableHead>
                      <TableHead style={{ color: '#94A3B8' }}>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dealers.map((dealer, index) => (
                        <TableRow
                          key={dealer.id}
                          style={{
                            backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B',
                            borderBottomColor: '#2A2A2A'
                          }}
                        >
                          <TableCell className="font-medium" style={{ color: '#F8FAFC' }}>
                            {dealer.full_name || dealer.fullName || 'N/A'}
                          </TableCell>
                          <TableCell style={{ color: '#94A3B8' }}>
                            {dealer.current_table || 'Unassigned'}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <span style={{ color: '#F8FAFC' }}>₹{dealer.daily_tips || 0}</span>
                              <button
                                className="transition-colors"
                                style={{ color: '#94A3B8' }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#D4AA5A'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#94A3B8'}
                                onClick={() => {
                                  showToast('info', `Total tips: ₹${dealer.daily_tips || 0}`)
                                }}
                              >
                                <ExternalLink className="w-4 h-4" />
                              </button>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={dealer.is_active ? 'Active' : 'Inactive'} />
                          </TableCell>
                          <TableCell>
                            <ActionButtons
                              onView={() => handleViewDealer(dealer)}
                              onEdit={() => handleEditDealer(dealer)}
                              onDelete={() => handleDeleteDealer(dealer)}
                              customActions={[
                                {
                                  icon: RefreshCw,
                                  onClick: () => handleAssignDealer(dealer),
                                  label: "Transfer/Reassign"
                                }
                              ]}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </TableComponent>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Add/Edit Dealer Dialog */}
      <FormDialog
        open={showAddDialog || showEditDialog}
        onOpenChange={(open) => {
          if (!open) {
            setShowAddDialog(false)
            setShowEditDialog(false)
          }
        }}
        title={showEditDialog ? 'Edit Dealer' : 'Add New Dealer'}
        description={showEditDialog ? 'Update dealer information' : 'Create a new dealer account'}
        onSubmit={() => handleSubmit(showEditDialog)}
        submitLabel={showEditDialog ? 'Update' : 'Create'}
        submitVariant="yellow"
        isLoading={submitting}
      >
        <FormField label="Full Name" required>
          <Input
            value={dealerForm.fullName}
            onChange={(e) => setDealerForm({ ...dealerForm, fullName: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter full name"
          />
        </FormField>
        <FormField label="Email" required>
          <Input
            type="email"
            value={dealerForm.email}
            onChange={(e) => setDealerForm({ ...dealerForm, email: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter email"
          />
        </FormField>
        <FormField label="Phone">
          <Input
            type="tel"
            value={dealerForm.phone}
            onChange={(e) => setDealerForm({ ...dealerForm, phone: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter phone number"
          />
        </FormField>
        {!showEditDialog && (
          <FormField label="Password" required>
            <Input
              type="password"
              value={dealerForm.password}
              onChange={(e) => setDealerForm({ ...dealerForm, password: e.target.value })}
              className="bg-gray-700 border-gray-600 text-white"
              placeholder="Enter password"
            />
          </FormField>
        )}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="dealer-isActive"
            checked={dealerForm.isActive}
            onChange={(e) => setDealerForm({ ...dealerForm, isActive: e.target.checked })}
            className="w-4 h-4"
          />
          <Label htmlFor="dealer-isActive" style={{ color: '#F8FAFC' }}>Active</Label>
        </div>
      </FormDialog>

      {/* View Dealer Dialog */}
      <ViewDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        title="Dealer Details"
        description="View dealer information"
      >
        {selectedDealer && (
          <>
            <div>
              <Label className="text-gray-400">Name:</Label>
              <p className="text-white">{selectedDealer.full_name || selectedDealer.fullName}</p>
            </div>
            <div>
              <Label className="text-gray-400">Current Table:</Label>
              <p className="text-white">{selectedDealer.current_table || 'Unassigned'}</p>
            </div>
            <div>
              <Label className="text-gray-400">Daily Tips:</Label>
              <p className="text-white">₹{selectedDealer.daily_tips || 0}</p>
            </div>
            <div>
              <Label className="text-gray-400">Status:</Label>
              <StatusBadge status={selectedDealer.is_active ? 'Active' : 'Inactive'} />
            </div>
          </>
        )}
      </ViewDialog>

      {/* Assign Table Dialog */}
      <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Assign Dealer to Table</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Select a table to assign {selectedDealer?.full_name || selectedDealer?.fullName || 'dealer'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="assign-table" style={{ color: '#F8FAFC' }}>Select Table</Label>
              <Select onValueChange={handleAssignTable}>
                <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
                  <SelectValue placeholder="Select a table" />
                </SelectTrigger>
                <SelectContent className="bg-gray-700 border-gray-600">
                  {tables.filter(t => t.status === 'OPEN').map(table => (
                    <SelectItem key={table.id} value={table.id}>
                      {table.name || `Table ${table.id.slice(0, 8)}`} - {table.gameType} (₹{table.stakes})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAssignDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Dealer"
        description="Are you sure you want to delete"
        itemName={selectedDealer?.full_name || selectedDealer?.fullName}
        onConfirm={handleDeleteConfirm}
        isLoading={submitting}
      />
    </div>
  )
}

export default function DealersPage() {
  return (
    <ToastProvider>
      <DealersPageContent />
    </ToastProvider>
  )
}
