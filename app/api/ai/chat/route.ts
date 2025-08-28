import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { aiChatSchema } from '@/lib/validators'
import { generateAIResponse, systemPrompts } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { classId, messages } = aiChatSchema.parse(body)

    // Check access to class
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        members: { select: { userId: true } },
        files: { select: { name: true, mime: true } },
        messages: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { name: true } } },
        },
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

    // Build context from class data
    const context = `
Class: ${classData.title}
Files: ${classData.files.map(f => f.name).join(', ')}
Recent messages: ${classData.messages.map(m => `${m.user.name}: ${m.content}`).join('\n')}
    `.trim()

    // Determine system prompt based on user message
    const userMessage = messages[messages.length - 1]?.content || ''
    let systemPrompt = systemPrompts.summarization

    if (userMessage.toLowerCase().includes('quiz') || userMessage.toLowerCase().includes('assessment')) {
      systemPrompt = systemPrompts.assessment
    } else if (userMessage.toLowerCase().includes('meeting') || userMessage.toLowerCase().includes('agenda')) {
      systemPrompt = systemPrompts.meeting
    }

    const response = await generateAIResponse(userMessage, systemPrompt, context)

    // Save AI message to database
    await prisma.message.create({
      data: {
        classId,
        userId: session.user.id,
        content: response,
        kind: 'AI',
      },
    })

    return NextResponse.json({ response })
  } catch (error) {
    console.error('Error in AI chat:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}