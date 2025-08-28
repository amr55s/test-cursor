'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { QrCode, Camera, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function JoinViaQR() {
  const [isOpen, setIsOpen] = useState(false)
  const [joinCode, setJoinCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleJoinByCode = async () => {
    if (!joinCode.trim()) return

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: joinCode.toUpperCase() }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to join class')
      }

      setIsOpen(false)
      router.push(`/dashboard/classes/${data.classId}`)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to join class')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // For MVP, we'll skip QR code reading implementation
    // In production, you would use a library like jsQR to decode the QR image
    setError('QR code scanning from image not implemented in MVP. Please use join code instead.')
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <QrCode className="h-4 w-4 mr-2" />
          Join via QR
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join Class</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {/* Join by Code */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Enter Join Code</h3>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter 6-8 character code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="flex-1"
                  maxLength={8}
                />
                <Button 
                  onClick={handleJoinByCode}
                  disabled={!joinCode.trim() || isLoading}
                >
                  Join
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* QR Code Options */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">QR Code Options</h3>
              <div className="space-y-2">
                <Button variant="outline" className="w-full" disabled>
                  <Camera className="h-4 w-4 mr-2" />
                  Scan with Camera (Coming Soon)
                </Button>
                <div className="relative">
                  <Button variant="outline" className="w-full" asChild>
                    <label>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload QR Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {error && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}