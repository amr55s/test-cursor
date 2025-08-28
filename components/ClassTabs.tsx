'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileDropZone } from '@/components/FileDropZone'
import { ChatPanel } from '@/components/ChatPanel'
import { 
  QrCode, 
  Copy, 
  Download, 
  Users, 
  FileText, 
  Brain, 
  Video,
  Calendar,
  ExternalLink,
  CheckCircle
} from 'lucide-react'
import { formatBytes, formatDateTime } from '@/lib/utils'
import QRCode from 'qrcode'

interface ClassTabsProps {
  classData: any
  isInstructor: boolean
  currentUser: any
}

export function ClassTabs({ classData, isInstructor, currentUser }: ClassTabsProps) {
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const inviteUrl = `${window.location.origin}/join/${classData.inviteToken}`

  const copyToClipboard = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text)
      if (type === 'code') {
        setCopiedCode(true)
        setTimeout(() => setCopiedCode(false), 2000)
      } else {
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2000)
      }
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const downloadQR = async () => {
    try {
      const qrDataUrl = await QRCode.toDataURL(inviteUrl, { width: 256, margin: 2 })
      const link = document.createElement('a')
      link.download = `${classData.title}-qr.png`
      link.href = qrDataUrl
      link.click()
    } catch (error) {
      console.error('Failed to generate QR:', error)
    }
  }

  const downloadFile = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/download`)
      const data = await response.json()
      
      if (data.downloadUrl) {
        const link = document.createElement('a')
        link.href = data.downloadUrl
        link.download = fileName
        link.click()
      }
    } catch (error) {
      console.error('Failed to download file:', error)
    }
  }

  const handleSendMessage = async (content: string) => {
    // This would integrate with the messaging API
    console.log('Send message:', content)
  }

  const handleAIAction = async (action: 'summarize' | 'assess' | 'meeting') => {
    // This would call the AI APIs
    console.log('AI action:', action)
  }

  return (
    <Tabs defaultValue="overview" className="space-y-4">
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="members">Members</TabsTrigger>
        <TabsTrigger value="files">Files</TabsTrigger>
        <TabsTrigger value="assessments">Assessments</TabsTrigger>
        <TabsTrigger value="meetings">Meetings</TabsTrigger>
        <TabsTrigger value="ai">AI Assistant</TabsTrigger>
      </TabsList>

      {/* Overview Tab */}
      <TabsContent value="overview" className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Join Information */}
          {isInstructor && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCode className="h-5 w-5" />
                  Class Access
                </CardTitle>
                <CardDescription>
                  Share these with your students to join the class
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Join Code</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="bg-muted px-3 py-2 rounded font-mono text-lg">
                      {classData.code}
                    </code>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(classData.code, 'code')}
                    >
                      {copiedCode ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium">Invite Link</label>
                  <div className="flex items-center gap-2 mt-1">
                    <input 
                      readOnly 
                      value={inviteUrl} 
                      className="bg-muted px-3 py-2 rounded text-sm flex-1"
                    />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(inviteUrl, 'link')}
                    >
                      {copiedLink ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button onClick={downloadQR} className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download QR Code
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Class Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Class Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Total Members</span>
                  <span className="font-medium">{classData._count.members}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Files Shared</span>
                  <span className="font-medium">{classData._count.files}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Messages</span>
                  <span className="font-medium">{classData._count.messages}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Assessments</span>
                  <span className="font-medium">{classData.assessments.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Meetings</span>
                  <span className="font-medium">{classData.meetings.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {classData.files.slice(0, 3).map((file: any) => (
                <div key={file.id} className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{file.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Uploaded {formatDateTime(file.createdAt)}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatBytes(file.size)}
                  </div>
                </div>
              ))}
              {classData.files.length === 0 && (
                <p className="text-sm text-muted-foreground">No files uploaded yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Members Tab */}
      <TabsContent value="members">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Class Members ({classData.members.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Instructor */}
              <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <Users className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <div className="font-medium">
                    {classData.instructor.name || classData.instructor.email}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {classData.instructor.email}
                  </div>
                </div>
                <Badge>Instructor</Badge>
              </div>

              {/* Students */}
              {classData.members.map((member: any) => (
                <div key={member.id} className="flex items-center gap-3 p-3 border rounded-lg">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <Users className="h-4 w-4 text-secondary-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">
                      {member.user.name || member.user.email}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Joined {formatDateTime(member.joinedAt)}
                    </div>
                  </div>
                  <Badge variant="secondary">Student</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Files Tab */}
      <TabsContent value="files" className="space-y-6">
        {isInstructor && (
          <FileDropZone 
            classId={classData.id}
            onUploadComplete={() => window.location.reload()}
          />
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Class Files ({classData.files.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {classData.files.length > 0 ? (
              <div className="space-y-3">
                {classData.files.map((file: any) => (
                  <div key={file.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{file.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatBytes(file.size)} • Uploaded {formatDateTime(file.createdAt)}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadFile(file.id, file.name)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No files uploaded yet</p>
                {isInstructor && (
                  <p className="text-sm">Upload files using the drop zone above</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Assessments Tab */}
      <TabsContent value="assessments">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              Assessments ({classData.assessments.length})
            </CardTitle>
            {isInstructor && (
              <Button>Create Assessment</Button>
            )}
          </CardHeader>
          <CardContent>
            {classData.assessments.length > 0 ? (
              <div className="space-y-3">
                {classData.assessments.map((assessment: any) => (
                  <div key={assessment.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Brain className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{assessment.title}</div>
                      <div className="text-sm text-muted-foreground">
                        Created {formatDateTime(assessment.createdAt)}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No assessments created yet</p>
                {isInstructor && (
                  <p className="text-sm">Create assessments to test student knowledge</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* Meetings Tab */}
      <TabsContent value="meetings">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Meetings ({classData.meetings.length})
            </CardTitle>
            {isInstructor && (
              <Button>Schedule Meeting</Button>
            )}
          </CardHeader>
          <CardContent>
            {classData.meetings.length > 0 ? (
              <div className="space-y-3">
                {classData.meetings.map((meeting: any) => (
                  <div key={meeting.id} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Calendar className="h-8 w-8 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{meeting.title}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDateTime(meeting.startAt)} - {formatDateTime(meeting.endAt)}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Video className="h-4 w-4 mr-1" />
                      Join
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No meetings scheduled yet</p>
                {isInstructor && (
                  <p className="text-sm">Schedule meetings for live sessions</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      {/* AI Assistant Tab */}
      <TabsContent value="ai">
        <ChatPanel
          classId={classData.id}
          messages={classData.messages}
          onSendMessage={handleSendMessage}
          onAIAction={handleAIAction}
        />
      </TabsContent>
    </Tabs>
  )
}