import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { joinClassSchema } from '@/lib/validators'

export async function POST(
  request: NextRequest,
  { params }: { params: { classId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { code, inviteToken } = joinClassSchema.parse(body)

    // Find class by code or invite token
    let classData
    if (code) {
      classData = await prisma.class.findUnique({
        where: { code: code.toUpperCase() },
      })
    } else if (inviteToken) {
      classData = await prisma.class.findUnique({
        where: { inviteToken },
      })
    }

    if (!classData) {
      return NextResponse.json({ error: 'Invalid code or invite link' }, { status: 400 })
    }

    // Check if user is already enrolled
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_classId: {
          userId: session.user.id,
          classId: classData.id,
        },
      },
    })

    if (existingEnrollment) {
      return NextResponse.json({ error: 'Already enrolled in this class' }, { status: 400 })
    }

    // Create enrollment
    await prisma.enrollment.create({
      data: {
        userId: session.user.id,
        classId: classData.id,
        role: 'STUDENT',
      },
    })

    return NextResponse.json({ 
      message: 'Successfully joined class',
      classId: classData.id,
      title: classData.title,
    })
  } catch (error) {
    console.error('Error joining class:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}