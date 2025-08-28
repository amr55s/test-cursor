import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateAIResponse, systemPrompts } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { classId } = await request.json()

    // Check access to class
    const classData = await prisma.class.findUnique({
      where: { id: classId },
      include: {
        members: { select: { userId: true } },
        files: { 
          select: { name: true, mime: true, createdAt: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        messages: {
          take: 20,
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

    // Build comprehensive context
    const context = `
Class: ${classData.title}
Recent Files: ${classData.files.map(f => `${f.name} (${f.createdAt.toDateString()})`).join(', ')}
Recent Messages: ${classData.messages.reverse().map(m => `${m.user.name}: ${m.content}`).join('\n')}
Member Count: ${classData.members.length}
    `.trim()

    const prompt = 'Please provide a comprehensive summary of this class including recent activities, key materials, and learning progress.'

    const summary = await generateAIResponse(prompt, systemPrompts.summarization, context)

    // Save summary as system message
    await prisma.message.create({
      data: {
        classId,
        userId: session.user.id,
        content: `**AI Class Summary**\n\n${summary}`,
        kind: 'AI',
      },
    })

    return NextResponse.json({ summary })
  } catch (error) {
    console.error('Error generating summary:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}