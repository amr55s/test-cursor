import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { pusherServer } from '@/lib/pusher'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { socket_id, channel_name } = await request.json()

    // Extract class ID from channel name
    const classId = channel_name.replace('presence-class-', '').replace('class-', '')

    // Check if user has access to this class
    const hasAccess = await prisma.class.findFirst({
      where: {
        id: classId,
        OR: [
          { instructorId: session.user.id },
          { members: { some: { userId: session.user.id } } },
        ],
      },
    })

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // For presence channels, include user info
    if (channel_name.startsWith('presence-')) {
      const presenceData = {
        user_id: session.user.id,
        user_info: {
          name: session.user.name || 'Anonymous',
          role: session.user.role,
        },
      }

      const authResponse = pusherServer.authorizeChannel(socket_id, channel_name, presenceData)
      return NextResponse.json(authResponse)
    }

    // For private channels, just authorize
    const authResponse = pusherServer.authorizeChannel(socket_id, channel_name)
    return NextResponse.json(authResponse)
  } catch (error) {
    console.error('Pusher auth error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}