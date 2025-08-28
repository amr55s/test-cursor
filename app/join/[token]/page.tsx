'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Loader2, AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface JoinPageProps {
  params: { token: string }
}

export default function JoinPage({ params }: JoinPageProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState('')
  const [classInfo, setClassInfo] = useState<any>(null)

  useEffect(() => {
    if (status === 'loading') return

    if (!session) {
      // Redirect to sign in with return URL
      router.push(`/api/auth/signin?callbackUrl=${encodeURIComponent(window.location.href)}`)
      return
    }

    // Auto-join if user is authenticated
    handleJoin()
  }, [session, status])

  const handleJoin = async () => {
    setIsJoining(true)
    setError('')

    try {
      const response = await fetch('/api/classes/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inviteToken: params.token }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to join class')
      }

      setClassInfo(data)
      
      // Redirect to class after a short delay
      setTimeout(() => {
        router.push(`/dashboard/classes/${data.classId}`)
      }, 2000)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to join class')
    } finally {
      setIsJoining(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return null // Will redirect to sign in
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-primary-foreground" />
          </div>
          <CardTitle>Join Class</CardTitle>
          <CardDescription>
            {isJoining 
              ? 'Joining class...' 
              : classInfo 
                ? `Successfully joined "${classInfo.title}"!`
                : 'Processing your invite'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          {isJoining && (
            <div className="space-y-4">
              <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">
                Adding you to the class...
              </p>
            </div>
          )}

          {classInfo && !isJoining && (
            <div className="space-y-4">
              <div className="text-green-600">
                <Users className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium">Welcome to the class!</p>
              </div>
              <p className="text-sm text-muted-foreground">
                You'll be redirected to the class shortly...
              </p>
              <Link href={`/dashboard/classes/${classInfo.classId}`}>
                <Button className="w-full">Go to Class Now</Button>
              </Link>
            </div>
          )}

          {error && (
            <div className="space-y-4">
              <div className="text-red-600">
                <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                <p className="font-medium">Failed to Join</p>
              </div>
              <p className="text-sm text-red-600">{error}</p>
              <div className="space-y-2">
                <Button onClick={handleJoin} variant="outline" className="w-full">
                  Try Again
                </Button>
                <Link href="/dashboard">
                  <Button variant="ghost" className="w-full">
                    Go to Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}