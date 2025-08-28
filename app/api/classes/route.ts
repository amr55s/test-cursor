import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { createClassSchema } from '@/lib/validators'
import { generateClassCode } from '@/lib/utils'
import { v4 as uuidv4 } from 'uuid'
import QRCode from 'qrcode'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const classes = await prisma.class.findMany({
      where: {
        OR: [
          { instructorId: session.user.id },
          { members: { some: { userId: session.user.id } } },
        ],
      },
      include: {
        instructor: { select: { name: true, email: true } },
        members: { select: { id: true } },
        _count: { select: { files: true, messages: true } },
      },
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json(classes)
  } catch (error) {
    console.error('Error fetching classes:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { title } = createClassSchema.parse(body)

    const code = generateClassCode()
    const inviteToken = uuidv4()

    const classData = await prisma.class.create({
      data: {
        title,
        code,
        inviteToken,
        instructorId: session.user.id,
      },
    })

    // Generate QR code
    const inviteUrl = `${process.env.NEXTAUTH_URL}/join/${inviteToken}`
    const qrSvg = await QRCode.toString(inviteUrl, { type: 'svg' })

    return NextResponse.json({
      ...classData,
      inviteUrl,
      qrSvg,
    })
  } catch (error) {
    console.error('Error creating class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}