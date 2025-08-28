import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { pusherServer, getClassChannel, PUSHER_EVENTS } from '@/lib/pusher'
import { sendMessageSchema } from '@/lib/validators'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { classId, content } = sendMessageSchema.parse(body)

    // Check if user has access to this class
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        members: { select: { userId: true } },
      },
    })

    if (!classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    const hasAccess = 
      classData.instructorId === session.user.id ||
      classData.members.some(member => member.userId === session.user.id)

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        classId,
        userId: session.user.id,
        content,
        kind: 'TEXT',
      },
      include: {
        user: { select: { name: true } },
      },
    })

    // Broadcast message via Pusher
    await pusherServer.trigger(getClassChannel(classId), PUSHER_EVENTS.MESSAGE_SENT, {
      id: message.id,
      content: message.content,
      kind: message.kind,
      user: message.user,
      createdAt: message.createdAt,
    })

    return NextResponse.json(message)
  } catch (error) {
    console.error('Error sending message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}