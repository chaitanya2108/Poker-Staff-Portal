"use client"

import { useState, useEffect } from "react"
import { Send, Square, Users, CheckCircle, User } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table as TableComponent, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { dashboardApi } from "@/lib/api"
import { 
  FormDialog, 
  DeleteConfirmDialog, 
  ViewDialog, 
  StatsGrid, 
  ActionButtons,
  FormField,
  FormSelect,
  LoadingSpinner,
  EmptyState
} from "@/components/common"

interface Notification {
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
}

function PushNotificationsPageContent() {
  const { showToast } = useToast()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [showSendDialog, setShowSendDialog] = useState(false)
  const [showViewDialog, setShowViewDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null)
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    message: '',
    audience: 'all',
    mediaUrl: '',
    scheduledAt: ''
  })

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    setLoading(true)
    try {
      const data = await dashboardApi.listNotifications()
      setNotifications(data)
      // If no data and no error, the API might not be implemented
      if (data.length === 0) {
        console.info('No notifications found. API endpoint: /admin/notifications')
      }
    } catch (error: any) {
      console.error('Failed to fetch notifications:', error)
      // Check if it's a 404 (endpoint not implemented)
      if (error.is404) {
        showToast('info', 'Push notifications API endpoint not yet implemented in backend')
      } else if (error.is403) {
        showToast('error', 'You do not have permission to view notifications')
      } else {
        showToast('error', error.message || 'Failed to fetch notifications')
      }
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const [stats, setStats] = useState({
    totalSent: 0,
    totalRecipients: 0,
    delivered: 0,
    successRate: '0',
    availablePlayers: 0
  })

  useEffect(() => {
    const loadStats = async () => {
      try {
        const statsData = await dashboardApi.getNotificationStats()
        setStats({
          totalSent: statsData.totalSent,
          totalRecipients: statsData.totalRecipients,
          delivered: statsData.totalDelivered,
          successRate: statsData.deliveryRate,
          availablePlayers: statsData.availablePlayers
        })
      } catch (error: any) {
        console.warn('Failed to fetch notification stats:', error)
        // Calculate from notifications if stats API fails
        setStats({
          totalSent: notifications.length,
          totalRecipients: notifications.reduce((sum, n) => sum + n.totalRecipients, 0),
          delivered: notifications.reduce((sum, n) => sum + n.deliveredCount, 0),
          successRate: notifications.length > 0 
            ? ((notifications.reduce((sum, n) => sum + n.deliveredCount, 0) / 
                notifications.reduce((sum, n) => sum + n.totalRecipients, 1)) * 100).toFixed(0)
            : '0',
          availablePlayers: 0
        })
      }
    }
    loadStats()
  }, [notifications.length])

  const handleSendNotification = async () => {
    if (!notificationForm.title || !notificationForm.message) {
      showToast('error', 'Please fill in title and message')
      return
    }

    // Convert scheduledAt from datetime-local format to ISO8601 if provided
    let scheduledAtISO: string | null = null
    if (notificationForm.scheduledAt) {
      const scheduledDate = new Date(notificationForm.scheduledAt)
      if (isNaN(scheduledDate.getTime())) {
        showToast('error', 'Invalid scheduled date/time')
        return
      }
      scheduledAtISO = scheduledDate.toISOString()
    }

    try {
      const created = await dashboardApi.sendNotification({
        title: notificationForm.title,
        message: notificationForm.message,
        audienceType: notificationForm.audience as 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific',
        mediaUrl: notificationForm.mediaUrl || null,
        targetUserIds: null, // TODO: Add support for specific users
        scheduledAt: scheduledAtISO
      })

      // Refresh notifications list
      await fetchNotifications()
      showToast('success', notificationForm.scheduledAt ? 'Notification scheduled successfully' : 'Notification sent successfully')
      setShowSendDialog(false)
      setNotificationForm({ title: '', message: '', audience: 'all', mediaUrl: '', scheduledAt: '' })
    } catch (error: any) {
      console.error('Failed to send notification:', error)
      showToast('error', error.message || 'Failed to send notification')
    }
  }

  const handleViewNotification = (notification: Notification) => {
    setSelectedNotification(notification)
    setShowViewDialog(true)
  }

  const handleDeleteNotification = (notification: Notification) => {
    setSelectedNotification(notification)
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedNotification) return

    try {
      await dashboardApi.deleteNotification(selectedNotification.id)
      
      // Refresh notifications list
      await fetchNotifications()
      showToast('success', 'Notification deleted successfully')
      setShowDeleteDialog(false)
      setSelectedNotification(null)
    } catch (error: any) {
      console.error('Failed to delete notification:', error)
      showToast('error', error.message || 'Failed to delete notification')
    }
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return 'Invalid Date'
    }
  }

  const getAudienceLabel = (audienceType: string) => {
    const labels: Record<string, string> = {
      'all': 'All Players',
      'new_players': 'New Players',
      'verified_players': 'Verified Players',
      'vip_players': 'VIP Players',
      'specific': 'Specific Players'
    }
    return labels[audienceType] || audienceType
  }

  const getStatusBadge = (status: string) => {
    const statusColors: Record<string, string> = {
      'pending': 'bg-yellow-600',
      'sending': 'bg-blue-600',
      'sent': 'bg-green-600',
      'failed': 'bg-red-600',
      'cancelled': 'bg-gray-600'
    }
    return statusColors[status] || 'bg-gray-600'
  }

  const getDeliveryRate = (notification: Notification) => {
    if (notification.totalRecipients === 0) return 0
    return Math.round((notification.deliveredCount / notification.totalRecipients) * 100)
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="Push Notifications"
        description="Send custom messages to players with media support"
        actionButton={{
          label: 'Send Notification',
          icon: Send,
          onClick: () => setShowSendDialog(true)
        }}
      />

      <main className="p-6">
        {/* Statistics Cards */}
        <StatsGrid
          stats={[
            {
              label: 'Total Sent',
              value: stats.totalSent,
              icon: <Square className="w-8 h-8" style={{ color: '#94A3B8' }} />
            },
            {
              label: 'Total Recipients',
              value: stats.totalRecipients,
              highlightColor: '#10B981',
              icon: <Users className="w-8 h-8" style={{ color: '#10B981' }} />
            },
            {
              label: 'Delivered',
              value: stats.delivered,
              highlightColor: '#F59E0B',
              description: `${stats.successRate}% Success Rate`,
              icon: <CheckCircle className="w-8 h-8" style={{ color: '#F59E0B' }} />
            },
            {
              label: 'Available Players',
              value: stats.availablePlayers,
              icon: <User className="w-8 h-8" style={{ color: '#94A3B8' }} />
            }
          ]}
          columns={4}
          className="mb-6"
        />

        {/* Notification History */}
        <Card style={{ backgroundColor: '#13161B', borderColor: '#2A2A2A', borderWidth: '2px' }}>
          <CardHeader>
            <CardTitle style={{ color: '#F8FAFC' }}>Notification History</CardTitle>
            <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>Recent push notifications sent to players</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <TableComponent>
                <TableHeader>
                  <TableRow style={{ borderBottomColor: '#2A2A2A' }}>
                    <TableHead style={{ color: '#94A3B8' }}>Title</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Audience</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Status</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Recipients</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Delivered</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Sent By</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Date</TableHead>
                    <TableHead style={{ color: '#94A3B8' }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow style={{ backgroundColor: '#0B0F12' }}>
                      <TableCell colSpan={8} className="text-center py-8" style={{ color: '#94A3B8' }}>
                        <LoadingSpinner message="Loading notifications..." />
                      </TableCell>
                    </TableRow>
                  ) : notifications.length === 0 ? (
                    <TableRow style={{ backgroundColor: '#0B0F12' }}>
                      <TableCell colSpan={8} className="text-center py-8" style={{ color: '#94A3B8' }}>
                        <EmptyState message="No notifications found. Send your first notification to get started." />
                      </TableCell>
                    </TableRow>
                  ) : (
                    notifications.map((notification, index) => (
                      <TableRow
                        key={notification.id}
                        style={{
                          backgroundColor: index % 2 === 0 ? '#0B0F12' : '#13161B',
                          borderBottomColor: '#2A2A2A'
                        }}
                      >
                        <TableCell className="font-medium" style={{ color: '#F8FAFC' }}>
                          {notification.title}
                        </TableCell>
                        <TableCell style={{ color: '#94A3B8' }}>
                          {getAudienceLabel(notification.audienceType)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusBadge(notification.status)} text-white`}>
                            {notification.status.toUpperCase()}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ color: '#94A3B8' }}>
                          {notification.totalRecipients}
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-yellow-600 text-white">
                            {getDeliveryRate(notification)}%
                          </Badge>
                        </TableCell>
                        <TableCell style={{ color: '#94A3B8' }}>
                          {notification.sentBy?.fullName || 'N/A'}
                        </TableCell>
                        <TableCell style={{ color: '#94A3B8' }}>
                          {formatDate(notification.createdAt)}
                        </TableCell>
                        <TableCell>
                          <ActionButtons
                            onView={() => handleViewNotification(notification)}
                            onDelete={() => handleDeleteNotification(notification)}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </TableComponent>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Send Notification Dialog */}
      <FormDialog
        open={showSendDialog}
        onOpenChange={setShowSendDialog}
        title="Send Notification"
        description="Send custom messages to players with media support"
        onSubmit={handleSendNotification}
        submitLabel="Send Notification"
        submitVariant="yellow"
      >
        <FormField label="Title" required>
          <Input
            value={notificationForm.title}
            onChange={(e) => setNotificationForm({ ...notificationForm, title: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter notification title"
          />
        </FormField>
        <FormField label="Message" required>
          <Textarea
            value={notificationForm.message}
            onChange={(e) => setNotificationForm({ ...notificationForm, message: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter notification message"
            rows={4}
          />
        </FormField>
        <FormField label="Target Audience">
          <FormSelect
            value={notificationForm.audience}
            onChange={(value) => setNotificationForm({ ...notificationForm, audience: value })}
            options={[
              { value: 'all', label: 'All Players' },
              { value: 'new_players', label: 'New Players' },
              { value: 'verified_players', label: 'Verified Players' },
              { value: 'vip_players', label: 'VIP Players' },
              { value: 'specific', label: 'Specific Players' }
            ]}
          />
        </FormField>
        <FormField label="Media URL (Optional)">
          <Input
            value={notificationForm.mediaUrl}
            onChange={(e) => setNotificationForm({ ...notificationForm, mediaUrl: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter media URL (image/video)"
          />
        </FormField>
        <FormField label="Schedule for Future (Optional)">
          <Input
            type="datetime-local"
            value={notificationForm.scheduledAt}
            onChange={(e) => setNotificationForm({ ...notificationForm, scheduledAt: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Leave empty to send immediately"
          />
          <p className="text-xs mt-1 text-gray-400">
            Leave empty to send immediately. Set a future date/time to schedule the notification.
          </p>
        </FormField>
      </FormDialog>

      {/* View Notification Dialog */}
      <ViewDialog
        open={showViewDialog}
        onOpenChange={setShowViewDialog}
        title="Notification Details"
      >
        {selectedNotification && (
          <>
            <div>
              <Label className="text-gray-400">Title:</Label>
              <p className="text-white">{selectedNotification.title}</p>
            </div>
            <div>
              <Label className="text-gray-400">Message:</Label>
              <p className="text-white">{selectedNotification.message}</p>
            </div>
            <div>
              <Label className="text-gray-400">Audience:</Label>
              <p className="text-white">{getAudienceLabel(selectedNotification.audienceType)}</p>
            </div>
            <div>
              <Label className="text-gray-400">Status:</Label>
              <p className="text-white">
                <Badge className={`${getStatusBadge(selectedNotification.status)} text-white`}>
                  {selectedNotification.status.toUpperCase()}
                </Badge>
              </p>
            </div>
            <div>
              <Label className="text-gray-400">Total Recipients:</Label>
              <p className="text-white">{selectedNotification.totalRecipients}</p>
            </div>
            <div>
              <Label className="text-gray-400">Delivered:</Label>
              <p className="text-white">{selectedNotification.deliveredCount} ({getDeliveryRate(selectedNotification)}%)</p>
            </div>
            <div>
              <Label className="text-gray-400">Failed:</Label>
              <p className="text-white">{selectedNotification.failedCount}</p>
            </div>
            <div>
              <Label className="text-gray-400">Opened:</Label>
              <p className="text-white">{selectedNotification.openedCount}</p>
            </div>
            <div>
              <Label className="text-gray-400">Sent By:</Label>
              <p className="text-white">{selectedNotification.sentBy?.fullName || 'N/A'}</p>
            </div>
            <div>
              <Label className="text-gray-400">Created At:</Label>
              <p className="text-white">{formatDate(selectedNotification.createdAt)}</p>
            </div>
            {selectedNotification.scheduledAt && (
              <div>
                <Label className="text-gray-400">Scheduled At:</Label>
                <p className="text-white">{formatDate(selectedNotification.scheduledAt)}</p>
              </div>
            )}
            {selectedNotification.sentAt && (
              <div>
                <Label className="text-gray-400">Sent At:</Label>
                <p className="text-white">{formatDate(selectedNotification.sentAt)}</p>
              </div>
            )}
            {selectedNotification.mediaUrl && (
              <div>
                <Label className="text-gray-400">Media URL:</Label>
                <p className="text-white break-all">{selectedNotification.mediaUrl}</p>
              </div>
            )}
          </>
        )}
      </ViewDialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Notification"
        description="Are you sure you want to delete"
        itemName={selectedNotification?.title}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default function PushNotificationsPage() {
  return (
    <ToastProvider>
      <PushNotificationsPageContent />
    </ToastProvider>
  )
}

