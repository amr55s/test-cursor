import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateAIResponse, systemPrompts } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user || session.user.role !== 'INSTRUCTOR') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { classId, topic } = await request.json()

    // Check access to class
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        files: { 
          select: { name: true, mime: true },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
    })

    if (!classData) {
      return NextResponse.json({ error: 'Class not found' }, { status: 404 })
    }

    if (classData.instructorId !== session.user.id) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    // Build context for assessment generation
    const context = `
Class: ${classData.title}
Topic: ${topic || 'General class content'}
Available Materials: ${classData.files.map(f => f.name).join(', ')}
    `.trim()

    const prompt = `Generate 5 multiple-choice questions for the topic "${topic || 'class content'}". 
    Make sure questions are educational and test understanding of key concepts.`

    const response = await generateAIResponse(prompt, systemPrompts.assessment, context)

    // Try to parse JSON response
    let assessmentItems
    try {
      assessmentItems = JSON.parse(response)
    } catch {
      // If JSON parsing fails, return error
      return NextResponse.json({ error: 'Failed to generate valid assessment' }, { status: 500 })
    }

    // Create assessment in database
    const assessment = await prisma.assessment.create({
      data: {
        classId,
        title: `AI Generated Quiz - ${topic || 'Class Content'}`,
        items: assessmentItems,
        createdBy: session.user.id,
      },
    })

    return NextResponse.json({ 
      assessment,
      items: assessmentItems,
    })
  } catch (error) {
    console.error('Error generating assessment:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}