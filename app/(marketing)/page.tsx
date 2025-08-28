import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Users, FileText, Bot, Video, QrCode, Sparkles } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold">MyClass</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/api/auth/signin">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/api/auth/signin">
              <Button>Get Started</Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-6">
            Modern Online Classroom
            <br />
            <span className="text-primary">Powered by AI</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Create engaging online classes with instant QR joining, file sharing, 
            AI-powered summaries, and seamless video meetings.
          </p>
          <Link href="/api/auth/signin">
            <Button size="lg" className="text-lg px-8 py-3">
              Start Teaching Today
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <QrCode className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Instant QR Joining</CardTitle>
              <CardDescription>
                Students join classes instantly with QR codes, join codes, or invite links
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>File Drop & Share</CardTitle>
              <CardDescription>
                Drag and drop files to share with your class. Secure cloud storage included
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Bot className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>AI Assistant</CardTitle>
              <CardDescription>
                Get class summaries, generate quizzes, and create meeting agendas with AI
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Video className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Video Meetings</CardTitle>
              <CardDescription>
                Built-in WebRTC meetings with AI-powered notes and summaries
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Real-time Collaboration</CardTitle>
              <CardDescription>
                Live chat, presence indicators, and instant notifications
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
              <CardTitle>Smart Assessments</CardTitle>
              <CardDescription>
                AI-generated quizzes and automatic grading to save time
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-8">
              <h3 className="text-2xl font-bold mb-4">Ready to get started?</h3>
              <p className="text-muted-foreground mb-6">
                Join thousands of educators using MyClass to create engaging online learning experiences.
              </p>
              <Link href="/api/auth/signin">
                <Button size="lg" className="mr-4">
                  Sign Up Free
                </Button>
              </Link>
              <Link href="#features">
                <Button variant="outline" size="lg">
                  Learn More
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-16 border-t">
        <div className="text-center text-muted-foreground">
          <p>&copy; 2024 MyClass. Built with Next.js, React, and AI.</p>
        </div>
      </footer>
    </div>
  )
}