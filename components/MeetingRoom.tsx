'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Users,
  Settings,
  MessageCircle
} from 'lucide-react'

interface MeetingRoomProps {
  meetingId: string
  isHost: boolean
  onEndMeeting: () => void
}

interface Participant {
  id: string
  name: string
  isHost: boolean
  videoEnabled: boolean
  audioEnabled: boolean
}

export function MeetingRoom({ meetingId, isHost, onEndMeeting }: MeetingRoomProps) {
  const [isConnected, setIsConnected] = useState(false)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [localVideoEnabled, setLocalVideoEnabled] = useState(true)
  const [localAudioEnabled, setLocalAudioEnabled] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())

  useEffect(() => {
    initializeMeeting()
    return () => {
      cleanup()
    }
  }, [])

  const initializeMeeting = async () => {
    try {
      // Get WebRTC configuration from server
      const configResponse = await fetch('/api/meetings/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ meetingId }),
      })

      if (!configResponse.ok) {
        throw new Error('Failed to get meeting configuration')
      }

      const config = await configResponse.json()

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      localStreamRef.current = stream
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      setIsConnected(true)
      setIsLoading(false)

      // For MVP, we'll simulate a simple meeting room
      // In production, you would integrate with a service like Twilio, Agora, or implement full WebRTC signaling
      setParticipants([
        {
          id: 'self',
          name: 'You',
          isHost,
          videoEnabled: localVideoEnabled,
          audioEnabled: localAudioEnabled,
        },
      ])
    } catch (error) {
      console.error('Failed to initialize meeting:', error)
      setError(error instanceof Error ? error.message : 'Failed to initialize meeting')
      setIsLoading(false)
    }
  }

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
    }
    peerConnectionsRef.current.forEach(pc => pc.close())
    peerConnectionsRef.current.clear()
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0]
      if (videoTrack) {
        videoTrack.enabled = !localVideoEnabled
        setLocalVideoEnabled(!localVideoEnabled)
      }
    }
  }

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !localAudioEnabled
        setLocalAudioEnabled(!localAudioEnabled)
      }
    }
  }

  const handleEndMeeting = () => {
    cleanup()
    onEndMeeting()
  }

  if (isLoading) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center">
        <div className="text-center">
          <Video className="h-12 w-12 mx-auto mb-4 animate-pulse" />
          <p>Connecting to meeting...</p>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full h-[600px] flex items-center justify-center">
        <div className="text-center">
          <VideoOff className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Meeting Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5" />
                Meeting Room
              </CardTitle>
              {isHost && <Badge>Host</Badge>}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Users className="h-3 w-3" />
                {participants.length}
              </Badge>
              {isConnected && (
                <Badge className="bg-green-500">
                  Connected
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Video Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Local Video */}
        <Card>
          <CardContent className="p-0">
            <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm">
                You {isHost && '(Host)'}
              </div>
              <div className="absolute bottom-2 right-2 flex gap-1">
                {!localVideoEnabled && (
                  <div className="bg-red-500 p-1 rounded">
                    <VideoOff className="h-3 w-3 text-white" />
                  </div>
                )}
                {!localAudioEnabled && (
                  <div className="bg-red-500 p-1 rounded">
                    <MicOff className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Remote Participants (Placeholder for MVP) */}
        <Card>
          <CardContent className="p-0">
            <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Users className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">Waiting for participants...</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Meeting Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-center gap-4">
            <Button
              variant={localAudioEnabled ? "outline" : "destructive"}
              size="icon"
              onClick={toggleAudio}
            >
              {localAudioEnabled ? (
                <Mic className="h-4 w-4" />
              ) : (
                <MicOff className="h-4 w-4" />
              )}
            </Button>

            <Button
              variant={localVideoEnabled ? "outline" : "destructive"}
              size="icon"
              onClick={toggleVideo}
            >
              {localVideoEnabled ? (
                <Video className="h-4 w-4" />
              ) : (
                <VideoOff className="h-4 w-4" />
              )}
            </Button>

            <Button
              variant="destructive"
              onClick={handleEndMeeting}
            >
              <PhoneOff className="h-4 w-4 mr-2" />
              End Meeting
            </Button>

            <Button variant="outline" size="icon">
              <MessageCircle className="h-4 w-4" />
            </Button>

            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Meeting Info */}
      <Card>
        <CardContent className="p-4">
          <div className="text-sm text-muted-foreground">
            <p><strong>Meeting ID:</strong> {meetingId}</p>
            <p><strong>Note:</strong> This is a basic WebRTC implementation for MVP. 
            In production, integrate with Twilio, Agora, or similar service for full functionality.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}