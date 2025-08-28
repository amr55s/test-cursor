import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Users, FileText, MessageCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface ClassCardProps {
  id: string
  title: string
  instructor: {
    name: string | null
    email: string
  }
  _count: {
    files: number
    messages: number
  }
  members: { id: string }[]
  updatedAt: Date
  isInstructor: boolean
}

export function ClassCard({ 
  id, 
  title, 
  instructor, 
  _count, 
  members, 
  updatedAt, 
  isInstructor 
}: ClassCardProps) {
  return (
    <Link href={`/dashboard/classes/${id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">{title}</CardTitle>
              <CardDescription>
                {isInstructor ? 'Instructor' : `by ${instructor.name || instructor.email}`}
              </CardDescription>
            </div>
            {isInstructor && (
              <Badge variant="secondary">Instructor</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              <span>{members.length} members</span>
            </div>
            <div className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              <span>{_count.files} files</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              <span>{_count.messages} messages</span>
            </div>
          </div>
          <div className="mt-2 text-xs text-muted-foreground">
            Updated {formatDate(updatedAt)}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}