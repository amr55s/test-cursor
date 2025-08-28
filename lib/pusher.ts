import Pusher from 'pusher'
import PusherClient from 'pusher-js'

// Server-side Pusher instance
export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
})

// Client-side Pusher instance (for client components)
export const pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
})

// Channel naming conventions
export const getClassChannel = (classId: string) => `class-${classId}`
export const getPresenceChannel = (classId: string) => `presence-class-${classId}`

// Event types
export const PUSHER_EVENTS = {
  MESSAGE_SENT: 'message-sent',
  USER_JOINED: 'user-joined',
  USER_LEFT: 'user-left',
  FILE_UPLOADED: 'file-uploaded',
  MEETING_STARTED: 'meeting-started',
  MEETING_ENDED: 'meeting-ended',
} as const