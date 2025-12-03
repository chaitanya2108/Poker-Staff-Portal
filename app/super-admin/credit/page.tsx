"use client"

import { useState, useEffect } from "react"
import { DollarSign, FileText, Filter, CheckCircle, XCircle, Eye } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { dashboardApi } from "@/lib/api"

// Mock data for credit requests
const mockCreditRequests: any[] = []
const mockProcessedRequests: any[] = []

interface CreditRequest {
  id: string
  playerName: string
  email: string
  amount: number | string
  description: string
  createdAt: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  rejectionReason?: string
  approvalNotes?: string
}

function CreditPageContent() {
  const { showToast } = useToast()
  const [creditRequests, setCreditRequests] = useState<CreditRequest[]>([])
  const [allCreditRequests, setAllCreditRequests] = useState<CreditRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL')
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<CreditRequest | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [approvalNotes, setApprovalNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    fetchCreditRequests()
  }, [])

  useEffect(() => {
    // Filter requests based on status
    if (statusFilter === 'ALL') {
      setCreditRequests(allCreditRequests)
    } else {
      setCreditRequests(allCreditRequests.filter(r => r.status === statusFilter))
    }
  }, [statusFilter, allCreditRequests])

  const fetchCreditRequests = async () => {
    setLoading(true)
    try {
      // Fetch all requests without status filter
      const requests = await dashboardApi.listCreditRequests({ limit: 100 })
      
      // Transform API response to match CreditRequest interface
      const transformedRequests: CreditRequest[] = (Array.isArray(requests) ? requests : mockCreditRequests).map((req: any) => {
        // Handle amount - could be string (BigInt) or number
        let amount: number | string = req.amount || 0
        if (typeof amount === 'string') {
          // Convert string to number for display, but keep as string if it's too large
          const numAmount = parseInt(amount, 10)
          amount = isNaN(numAmount) ? amount : numAmount
        }
        
        return {
          id: req.id,
          playerName: req.playerName || req.player_name || req.user?.fullName || 'Unknown Player',
          email: req.email || req.user?.email || '',
          amount: amount,
          description: req.description || req.reason || '',
          createdAt: req.createdAt || req.created_at || new Date().toISOString(),
          status: req.status || 'PENDING',
          rejectionReason: req.rejectionReason || req.rejection_reason,
          approvalNotes: req.approvalNotes || req.approval_notes
        }
      })
      
      setAllCreditRequests(transformedRequests)
      setCreditRequests(transformedRequests)
    } catch (error: any) {
      console.error('Failed to fetch credit requests:', error)
      setAllCreditRequests(mockCreditRequests)
      setCreditRequests(mockCreditRequests)
      showToast('error', 'Using mock data - API unavailable')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = (request: CreditRequest) => {
    setSelectedRequest(request)
    setApprovalNotes('')
    setShowApproveDialog(true)
  }

  const handleReject = (request: CreditRequest) => {
    setSelectedRequest(request)
    setRejectionReason('')
    setShowRejectDialog(true)
  }

  const handleView = (request: CreditRequest) => {
    setSelectedRequest(request)
    setShowViewDialog(true)
  }

  const handleApproveConfirm = async () => {
    if (!selectedRequest) return

    setSubmitting(true)
    try {
      await dashboardApi.approveCreditRequest(selectedRequest.id, approvalNotes)
      // Refresh all requests
      await fetchCreditRequests()
      showToast('success', 'Credit request approved successfully')
      setShowApproveDialog(false)
    } catch (error: any) {
      console.error('Failed to approve credit:', error)
      showToast('error', error.message || 'Failed to approve credit request')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRejectConfirm = async () => {
    if (!selectedRequest || !rejectionReason) {
      showToast('error', 'Please provide a rejection reason')
      return
    }

    setSubmitting(true)
    try {
      await dashboardApi.rejectCreditRequest(selectedRequest.id, rejectionReason)
      // Refresh all requests
      await fetchCreditRequests()
      showToast('success', 'Credit request rejected')
      setShowRejectDialog(false)
    } catch (error: any) {
      console.error('Failed to reject credit:', error)
      showToast('error', error.message || 'Failed to reject credit request')
    } finally {
      setSubmitting(false)
    }
  }

  const formatAmount = (amount: number | string): string => {
    if (typeof amount === 'string') {
      const numAmount = parseInt(amount, 10)
      if (isNaN(numAmount)) return amount
      return `₹${numAmount.toLocaleString()}`
    }
    return `₹${amount.toLocaleString()}`
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge className="bg-yellow-600 text-white px-3 py-1 rounded-full">
            Pending
          </Badge>
        )
      case 'APPROVED':
        return (
          <Badge className="bg-green-600 text-white px-3 py-1 rounded-full">
            Approved
          </Badge>
        )
      case 'REJECTED':
        return (
          <Badge className="bg-red-600 text-white px-3 py-1 rounded-full">
            Rejected
          </Badge>
        )
      default:
        return (
          <Badge className="bg-gray-600 text-white px-3 py-1 rounded-full">
            {status}
          </Badge>
        )
    }
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="Credit Approvals"
        description="Manage player credit requests and approvals"
      />

      <main className="p-6">
        {/* Filter Section */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px', marginBottom: '24px' }}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Filter className="w-5 h-5" style={{ color: '#D4AA5A' }} />
                <Label htmlFor="status-filter" style={{ color: '#F8FAFC' }}>Filter by Status:</Label>
                <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                  <SelectTrigger 
                    id="status-filter" 
                    className="w-[180px]"
                    style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                  >
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A' }}>
                    <SelectItem value="ALL" style={{ color: '#F8FAFC' }}>All Statuses</SelectItem>
                    <SelectItem value="PENDING" style={{ color: '#F8FAFC' }}>Pending</SelectItem>
                    <SelectItem value="APPROVED" style={{ color: '#F8FAFC' }}>Approved</SelectItem>
                    <SelectItem value="REJECTED" style={{ color: '#F8FAFC' }}>Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Badge className="bg-gray-700 text-white px-3 py-1">
                {creditRequests.length} {statusFilter === 'ALL' ? 'Total' : statusFilter}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Credit Requests List */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <CardHeader>
            <CardTitle className="flex items-center" style={{ color: '#F8FAFC' }}>
              <DollarSign className="w-5 h-5 mr-2" style={{ color: '#D4AA5A' }} />
              Credit Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
              </div>
            ) : creditRequests.length === 0 ? (
              <div className="text-center py-12" style={{ color: '#94A3B8' }}>
                No credit requests found
              </div>
            ) : (
              <div className="space-y-4">
                {creditRequests.map((request) => (
                  <Card
                    key={request.id}
                    style={{ 
                      backgroundColor: '#0B0F12', 
                      borderColor: '#2A2A2A', 
                      borderWidth: '2px',
                      borderRadius: '8px'
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        {/* Left: Icon and Info */}
                        <div className="flex items-center space-x-4 flex-1">
                          <div 
                            className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                            style={{ backgroundColor: '#3B82F6' }}
                          >
                            <DollarSign className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg mb-1" style={{ color: '#F8FAFC' }}>
                              {request.playerName}
                            </h3>
                            <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>
                              {request.email}
                            </p>
                            <p className="text-sm mb-1" style={{ color: '#94A3B8' }}>
                              Amount: {formatAmount(request.amount)}
                            </p>
                            {request.description && (
                              <p className="text-sm" style={{ color: '#94A3B8' }}>
                                {request.description}
                              </p>
                            )}
                            <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
                              Created: {new Date(request.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Right: Status and Actions */}
                        <div className="flex items-center space-x-3">
                          {getStatusBadge(request.status)}
                          <Button
                            variant="outline"
                            style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#0B0F12'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#13161B'}
                            onClick={() => handleView(request)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </Button>
                          {request.status === 'PENDING' && (
                            <>
                              <Button
                                className="bg-green-600 hover:bg-green-700 text-white"
                                onClick={() => handleApprove(request)}
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Approve
                              </Button>
                              <Button
                                variant="destructive"
                                className="bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => handleReject(request)}
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* View Details Dialog */}
      <Dialog open={showViewDialog} onOpenChange={setShowViewDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>
              Credit Request Details - {selectedRequest?.playerName}
            </DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              View complete details for this credit request
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label style={{ color: '#94A3B8' }}>Player Name</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedRequest.playerName}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Email</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedRequest.email}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Amount</Label>
                  <p style={{ color: '#F8FAFC' }}>{formatAmount(selectedRequest.amount)}</p>
                </div>
                <div>
                  <Label style={{ color: '#94A3B8' }}>Status</Label>
                  <div>{getStatusBadge(selectedRequest.status)}</div>
                </div>
                <div className="col-span-2">
                  <Label style={{ color: '#94A3B8' }}>Description</Label>
                  <p style={{ color: '#F8FAFC' }}>{selectedRequest.description || 'No description provided'}</p>
                </div>
                {selectedRequest.approvalNotes && (
                  <div className="col-span-2">
                    <Label style={{ color: '#94A3B8' }}>Approval Notes</Label>
                    <p style={{ color: '#F8FAFC' }}>{selectedRequest.approvalNotes}</p>
                  </div>
                )}
                {selectedRequest.rejectionReason && (
                  <div className="col-span-2">
                    <Label style={{ color: '#94A3B8' }}>Rejection Reason</Label>
                    <p style={{ color: '#F8FAFC' }}>{selectedRequest.rejectionReason}</p>
                  </div>
                )}
                <div>
                  <Label style={{ color: '#94A3B8' }}>Created At</Label>
                  <p style={{ color: '#F8FAFC' }}>{new Date(selectedRequest.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowViewDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#D4AA5A' }}>Approve Credit Request</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Approve credit request for {selectedRequest?.playerName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="approval-notes" style={{ color: '#F8FAFC' }}>Notes (Optional)</Label>
              <Textarea
                id="approval-notes"
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Add any notes about this approval..."
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowApproveDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApproveConfirm}
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {submitting ? 'Approving...' : 'Approve'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
          <DialogHeader>
            <DialogTitle style={{ color: '#DC2626' }}>Reject Credit Request</DialogTitle>
            <DialogDescription style={{ color: '#94A3B8' }}>
              Reject credit request for {selectedRequest?.playerName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="rejection-reason" style={{ color: '#F8FAFC' }}>Rejection Reason *</Label>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white"
                placeholder="Please provide a reason for rejection..."
                rows={4}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
              className="border-gray-600 text-gray-200 hover:bg-gray-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleRejectConfirm}
              disabled={submitting || !rejectionReason}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {submitting ? 'Rejecting...' : 'Reject'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function CreditPage() {
  return (
    <ToastProvider>
      <CreditPageContent />
    </ToastProvider>
  )
}
