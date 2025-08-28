import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import QRCode from 'qrcode'

export async function GET(
  request: NextRequest,
  { params }: { params: { classId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const classData = await prisma.class.findUnique({
      where: { id: params.classId },
      select: { instructorId: true, inviteToken: true },
    })

    if (!classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    if (classData.instructorId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'svg'

    const inviteUrl = `${process.env.NEXTAUTH_URL}/join/${classData.inviteToken}`

    if (format === 'png') {
      const qrBuffer = await QRCode.toBuffer(inviteUrl, { 
        type: 'png',
        width: 256,
        margin: 2,
      })
      
      return new NextResponse(qrBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Content-Disposition': `attachment; filename="class-qr.png"`,
        },
      })
    } else {
      const qrSvg = await QRCode.toString(inviteUrl, { 
        type: 'svg',
        width: 256,
        margin: 2,
      })
      
      return new NextResponse(qrSvg, {
        headers: {
          'Content-Type': 'image/svg+xml',
        },
      })
    }
  } catch (error) {
    console.error('Error generating QR code:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}