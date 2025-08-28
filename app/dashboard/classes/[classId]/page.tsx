import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ClassTabs } from '@/components/ClassTabs'

interface ClassPageProps {
  params: { classId: string }
}

export default async function ClassPage({ params }: ClassPageProps) {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    redirect('/api/auth/signin')
  }

  // Fetch class data
  const classData = await prisma.class.findUnique({
    where: { id: params.classId },
    include: {
      instructor: { select: { id: true, name: true, email: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, role: true } },
        },
        orderBy: { joinedAt: 'asc' },
      },
      files: {
        orderBy: { createdAt: 'desc' },
      },
      assessments: {
        select: { id: true, title: true, createdAt: true, createdBy: true },
        orderBy: { createdAt: 'desc' },
      },
      meetings: {
        orderBy: { startAt: 'asc' },
      },
      messages: {
        include: {
          user: { select: { name: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
      _count: {
        select: { members: true, files: true, messages: true },
      },
    },
  })

  if (!classData) {
    redirect('/dashboard/classes')
  }

  // Check if user has access to this class
  const hasAccess = 
    classData.instructorId === session.user.id ||
    classData.members.some(member => member.userId === session.user.id)

  if (!hasAccess) {
    redirect('/dashboard/classes')
  }

  const isInstructor = classData.instructorId === session.user.id

  return (
    <div className="space-y-6">
      {/* Class Header */}
      <div>
        <h1 className="text-3xl font-bold">{classData.title}</h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
          <span>Instructor: {classData.instructor.name || classData.instructor.email}</span>
          <span>•</span>
          <span>{classData._count.members} members</span>
          <span>•</span>
          <span>{classData._count.files} files</span>
          <span>•</span>
          <span>{classData._count.messages} messages</span>
        </div>
      </div>

      {/* Class Tabs */}
      <ClassTabs 
        classData={classData}
        isInstructor={isInstructor}
        currentUser={session.user}
      />
    </div>
  )
}