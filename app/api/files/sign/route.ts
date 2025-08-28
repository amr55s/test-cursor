import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { signFileUploadSchema } from '@/lib/validators'
import { generatePresignedUploadUrl } from '@/lib/s3'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { classId, name, mime, size } = signFileUploadSchema.parse(body)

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

    // Generate unique key for S3
    const fileExtension = name.split('.').pop()
    const key = `classes/${classId}/${uuidv4()}.${fileExtension}`

    // Generate presigned URL
    const uploadUrl = await generatePresignedUploadUrl(key, mime)

    // Store file metadata in database
    const fileRecord = await prisma.fileObject.create({
      data: {
        classId,
        key,
        name,
        size,
        mime,
        uploadedBy: session.user.id,
      },
    })

    return NextResponse.json({
      uploadUrl,
      key,
      fileId: fileRecord.id,
    })
  } catch (error) {
    console.error('Error signing file upload:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}