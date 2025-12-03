"use client"

import { useState } from "react"
import { BarChart3, Video, Plus, Upload, Pause, Trash2 } from "lucide-react"
import { StaffManagementHeader } from "@/components/staff"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ToastProvider, useToast } from "@/components/ui/toast"
import { dashboardApi } from "@/lib/api"
import { 
  FormDialog, 
  DeleteConfirmDialog, 
  StatusBadge,
  FormField,
  FormSelect,
  LoadingSpinner,
  EmptyState
} from "@/components/common"
import { useEffect } from "react"

interface Offer {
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
}

function OffersPageContent() {
  const { showToast } = useToast()
  const [offers, setOffers] = useState<Offer[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null)
  const [offerForm, setOfferForm] = useState({
    title: '',
    description: '',
    audience: 'all',
    priority: '10',
    offerType: 'banner'
  })

  useEffect(() => {
    fetchOffers()
  }, [])

  const fetchOffers = async () => {
    setLoading(true)
    try {
      const data = await dashboardApi.listOffers()
      setOffers(data)
      // If no data and no error, the API might not be implemented
      if (data.length === 0) {
        console.info('No offers found. API endpoint: /admin/offers')
      }
    } catch (error: any) {
      console.error('Failed to fetch offers:', error)
      // Check if it's a 404 (endpoint not implemented)
      if (error.is404) {
        showToast('info', 'Promotional offers API endpoint not yet implemented in backend')
      } else if (error.is403) {
        showToast('error', 'You do not have permission to view offers')
      } else {
        showToast('error', error.message || 'Failed to fetch offers')
      }
      setOffers([])
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOffer = async () => {
    if (!offerForm.title || !offerForm.description) {
      showToast('error', 'Please fill in title and description')
      return
    }

    try {
      const created = await dashboardApi.createOffer({
        title: offerForm.title,
        description: offerForm.description,
        offerType: offerForm.offerType as 'banner' | 'popup' | 'notification' | 'video',
        audience: offerForm.audience as 'all' | 'new_players' | 'verified_players' | 'vip_players' | 'specific',
        priority: parseInt(offerForm.priority) || 10,
        status: 'active'
      })

      // Refresh offers list
      await fetchOffers()
      showToast('success', 'Offer created successfully')
      setShowCreateDialog(false)
      setOfferForm({ title: '', description: '', audience: 'all', priority: '10', offerType: 'banner' })
    } catch (error: any) {
      console.error('Failed to create offer:', error)
      showToast('error', error.message || 'Failed to create offer')
    }
  }

  const handleDeactivate = async (offer: Offer) => {
    try {
      const newStatus = offer.status === 'active' ? 'inactive' : 'active'
      await dashboardApi.updateOfferStatus(offer.id, newStatus)
      
      // Refresh offers list
      await fetchOffers()
      showToast('success', `Offer ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`)
    } catch (error: any) {
      console.error('Failed to update offer status:', error)
      showToast('error', error.message || 'Failed to update offer status')
    }
  }

  const handleDeleteOffer = (offer: Offer) => {
    setSelectedOffer(offer)
    setShowDeleteDialog(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedOffer) return

    try {
      await dashboardApi.deleteOffer(selectedOffer.id)
      
      // Refresh offers list
      await fetchOffers()
      showToast('success', 'Offer deleted successfully')
      setShowDeleteDialog(false)
      setSelectedOffer(null)
    } catch (error: any) {
      console.error('Failed to delete offer:', error)
      showToast('error', error.message || 'Failed to delete offer')
    }
  }

  const handleUploadMedia = async (offer: Offer) => {
    // Create a file input element
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*,video/*'
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0]
      if (!file) return

      // Validate file type
      const isImage = file.type.startsWith('image/')
      const isVideo = file.type.startsWith('video/')
      if (!isImage && !isVideo) {
        showToast('error', 'Invalid file type. Please select an image or video file.')
        return
      }

      // Validate file size (10MB for images, 50MB for videos)
      const maxImageSize = 10 * 1024 * 1024 // 10MB
      const maxVideoSize = 50 * 1024 * 1024 // 50MB
      if (isImage && file.size > maxImageSize) {
        showToast('error', 'Image file size exceeds 10MB limit.')
        return
      }
      if (isVideo && file.size > maxVideoSize) {
        showToast('error', 'Video file size exceeds 50MB limit.')
        return
      }

      try {
        showToast('info', 'Uploading media...')
        const result = await dashboardApi.uploadOfferMedia(offer.id, file, isImage ? 'image' : 'video')
        
        // Update the offer with new media URLs
        await dashboardApi.updateOffer(offer.id, {
          mediaUrl: result.mediaUrl,
          thumbnailUrl: result.thumbnailUrl || null,
        })
        
        // Refresh offers list
        await fetchOffers()
        showToast('success', 'Media uploaded successfully')
      } catch (error: any) {
        console.error('Failed to upload media:', error)
        if (error.is413) {
          showToast('error', 'File size exceeds limit. Maximum 10MB for images, 50MB for videos.')
        } else if (error.is400) {
          showToast('error', error.message || 'Invalid file type. Only images and videos are allowed.')
        } else {
          showToast('error', error.message || 'Failed to upload media')
        }
      }
    }
    input.click()
  }

  return (
    <div className="w-full max-w-none overflow-x-hidden min-h-screen bg-gray-900">
      <StaffManagementHeader
        title="Offers Management"
        description="Manage promotional offers for the player dashboard"
        actionButton={{
          label: 'Create New Offer',
          icon: Plus,
          onClick: () => setShowCreateDialog(true)
        }}
      />

      <main className="p-6">
        {/* Offers Grid */}
        {loading ? (
          <LoadingSpinner message="Loading offers..." />
        ) : offers.length === 0 ? (
          <EmptyState message="No offers found. Create your first offer to get started." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offers.map((offer) => {
            const IconComponent = offer.offerType === 'video' ? Video : BarChart3
            const getAudienceLabel = (audience: string) => {
              const labels: Record<string, string> = {
                'all': 'All Players',
                'new_players': 'New Players',
                'verified_players': 'Verified Players',
                'vip_players': 'VIP Players',
                'specific': 'Specific Players'
              }
              return labels[audience] || audience
            }
            return (
              <Card 
                key={offer.id} 
                style={{ 
                  backgroundColor: '#13161B', 
                  borderColor: '#2A2A2A', 
                  borderWidth: '2px',
                  borderRadius: '8px'
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start space-x-3 mb-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: '#3B82F6' }}
                    >
                      <IconComponent className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-lg truncate" style={{ color: '#F8FAFC' }}>
                          {offer.title}
                        </h3>
                        <StatusBadge 
                          status={offer.status} 
                          variant={offer.status === 'active' ? 'active' : 'inactive'} 
                          className="px-2 py-0.5 rounded-full text-xs" 
                        />
                      </div>
                      <p className="text-sm mb-3" style={{ color: '#94A3B8' }}>
                        {offer.description || 'No description'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Type:</span>
                      <span style={{ color: '#F8FAFC' }} className="capitalize">{offer.offerType}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Audience:</span>
                      <span style={{ color: '#F8FAFC' }}>{getAudienceLabel(offer.audience)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Priority:</span>
                      <span style={{ color: '#F8FAFC' }}>{offer.priority}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Views:</span>
                      <span style={{ color: '#F8FAFC' }}>{offer.viewsCount}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span style={{ color: '#94A3B8' }}>Clicks:</span>
                      <span style={{ color: '#F8FAFC' }}>{offer.clicksCount}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 pt-4 border-t" style={{ borderColor: '#2A2A2A' }}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#13161B'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B0F12'}
                      onClick={() => handleUploadMedia(offer)}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Media
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#2A2A2A', color: '#F8FAFC' }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#13161B'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#0B0F12'}
                      onClick={() => handleDeactivate(offer)}
                    >
                      <Pause className="w-4 h-4 mr-2" />
                      {offer.status === 'active' ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="transition-colors"
                      style={{ backgroundColor: '#0B0F12', borderColor: '#EF4444', color: '#EF4444' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#EF4444'
                        e.currentTarget.style.color = '#F8FAFC'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#0B0F12'
                        e.currentTarget.style.color = '#EF4444'
                      }}
                      onClick={() => handleDeleteOffer(offer)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          </div>
        )}
      </main>

      {/* Create Offer Dialog */}
      <FormDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        title="Create New Offer"
        description="Create a new promotional offer for players"
        onSubmit={handleCreateOffer}
        submitLabel="Create Offer"
        submitVariant="yellow"
      >
        <FormField label="Title" required>
          <Input
            value={offerForm.title}
            onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter offer title"
          />
        </FormField>
        <FormField label="Description" required>
          <Textarea
            value={offerForm.description}
            onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter offer description"
            rows={3}
          />
        </FormField>
        <FormField label="Offer Type">
          <FormSelect
            value={offerForm.offerType}
            onChange={(value) => setOfferForm({ ...offerForm, offerType: value })}
            options={[
              { value: 'banner', label: 'Banner' },
              { value: 'popup', label: 'Popup' },
              { value: 'notification', label: 'Notification' },
              { value: 'video', label: 'Video' }
            ]}
          />
        </FormField>
        <FormField label="Target Audience">
          <FormSelect
            value={offerForm.audience}
            onChange={(value) => setOfferForm({ ...offerForm, audience: value })}
            options={[
              { value: 'all', label: 'All Players' },
              { value: 'new_players', label: 'New Players' },
              { value: 'verified_players', label: 'Verified Players' },
              { value: 'vip_players', label: 'VIP Players' },
              { value: 'specific', label: 'Specific Players' }
            ]}
          />
        </FormField>
        <FormField label="Priority">
          <Input
            type="number"
            value={offerForm.priority}
            onChange={(e) => setOfferForm({ ...offerForm, priority: e.target.value })}
            className="bg-gray-700 border-gray-600 text-white"
            placeholder="Enter priority (1-100)"
          />
        </FormField>
      </FormDialog>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Offer"
        description="Are you sure you want to delete"
        itemName={selectedOffer?.title}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default function OffersPage() {
  return (
    <ToastProvider>
      <OffersPageContent />
    </ToastProvider>
  )
}
