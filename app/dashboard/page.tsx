import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ClassCard } from '@/components/ClassCard'
import { JoinViaQR } from '@/components/JoinViaQR'
import { Plus, Users, FileText, MessageCircle, TrendingUp } from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user) {
    return null
  }

  // Fetch user's classes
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
    take: 6,
  })

  // Calculate stats
  const totalClasses = classes.length
  const totalMembers = classes.reduce((sum, cls) => sum + cls.members.length, 0)
  const totalFiles = classes.reduce((sum, cls) => sum + cls._count.files, 0)
  const totalMessages = classes.reduce((sum, cls) => sum + cls._count.messages, 0)

  const instructorClasses = classes.filter(cls => cls.instructorId === session.user.id)
  const studentClasses = classes.filter(cls => cls.instructorId !== session.user.id)

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {session.user.name || 'User'}!
        </h1>
        <p className="text-muted-foreground">
          {session.user.role === 'INSTRUCTOR' 
            ? 'Manage your classes and engage with students'
            : 'Access your classes and learning materials'
          }
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{totalClasses}</div>
                <div className="text-sm text-muted-foreground">Classes</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{totalMembers}</div>
                <div className="text-sm text-muted-foreground">Members</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{totalFiles}</div>
                <div className="text-sm text-muted-foreground">Files</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">{totalMessages}</div>
                <div className="text-sm text-muted-foreground">Messages</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Get started with common tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            {session.user.role === 'INSTRUCTOR' && (
              <Link href="/dashboard/classes/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Class
                </Button>
              </Link>
            )}
            <JoinViaQR />
            <Link href="/dashboard/classes">
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                View All Classes
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Classes */}
      {instructorClasses.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">My Classes</h2>
            <Link href="/dashboard/classes">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {instructorClasses.slice(0, 3).map((classItem) => (
              <ClassCard
                key={classItem.id}
                {...classItem}
                isInstructor={true}
              />
            ))}
          </div>
        </div>
      )}

      {studentClasses.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Enrolled Classes</h2>
            <Link href="/dashboard/classes">
              <Button variant="outline">View All</Button>
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentClasses.slice(0, 3).map((classItem) => (
              <ClassCard
                key={classItem.id}
                {...classItem}
                isInstructor={false}
              />
            ))}
          </div>
        </div>
      )}

      {classes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No classes yet</h3>
            <p className="text-muted-foreground mb-4">
              {session.user.role === 'INSTRUCTOR' 
                ? 'Create your first class to get started'
                : 'Join a class using a QR code or invite link'
              }
            </p>
            <div className="flex justify-center gap-4">
              {session.user.role === 'INSTRUCTOR' && (
                <Link href="/dashboard/classes/new">
                  <Button>Create Class</Button>
                </Link>
              )}
              <JoinViaQR />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}