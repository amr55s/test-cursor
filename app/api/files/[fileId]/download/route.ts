import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generatePresignedDownloadUrl } from '@/lib/s3'

export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const file = await prisma.fileObject.findUnique({
      where: { id: params.fileId },
      include: {
        class: {
          include: {
            members: { select: { userId: true } },
          },
        },
      },
    })

    if (!file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    // Check access
    const hasAccess = 
      file.class.instructorId === session.user.id ||
      file.class.members.some(member => member.userId === session.user.id)

    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const downloadUrl = await generatePresignedDownloadUrl(file.key)

    return NextResponse.json({ downloadUrl })
  } catch (error) {
    console.error('Error generating download URL:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}