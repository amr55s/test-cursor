import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { ClassCard } from '@/components/ClassCard'
import { JoinViaQR } from '@/components/JoinViaQR'
import { Plus, Users } from 'lucide-react'
import Link from 'next/link'

export default async function ClassesPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    return null
  }

  // Fetch all user's classes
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

  const instructorClasses = classes.filter(cls => cls.instructorId === session.user.id)
  const studentClasses = classes.filter(cls => cls.instructorId !== session.user.id)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Classes</h1>
          <p className="text-muted-foreground">
            Manage your classes and access learning materials
          </p>
        </div>
        <div className="flex gap-4">
          {session.user.role === 'INSTRUCTOR' && (
            <Link href="/dashboard/classes/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Class
              </Button>
            </Link>
          )}
          <JoinViaQR />
        </div>
      </div>

      {/* Instructor Classes */}
      {instructorClasses.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">My Classes</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructorClasses.map((classItem) => (
              <ClassCard
                key={classItem.id}
                {...classItem}
                isInstructor={true}
              />
            ))}
          </div>
        </div>
      )}

      {/* Student Classes */}
      {studentClasses.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4">Enrolled Classes</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentClasses.map((classItem) => (
              <ClassCard
                key={classItem.id}
                {...classItem}
                isInstructor={false}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {classes.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No classes yet</h3>
          <p className="text-muted-foreground mb-4">
            {session.user.role === 'INSTRUCTOR' 
              ? 'Create your first class to start teaching'
              : 'Join a class to start learning'
            }
          </p>
          <div className="flex justify-center gap-4">
            {session.user.role === 'INSTRUCTOR' && (
              <Link href="/dashboard/classes/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Class
                </Button>
              </Link>
            )}
            <JoinViaQR />
          </div>
        </div>
      )}
    </div>
  )
}