import { z } from 'zod'

// Class schemas
export const createClassSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
})

export const joinClassSchema = z.object({
  code: z.string().optional(),
  inviteToken: z.string().optional(),
}).refine(data => data.code || data.inviteToken, {
  message: 'Either code or invite token is required'
})

// File schemas
export const signFileUploadSchema = z.object({
  classId: z.string().cuid(),
  name: z.string().min(1),
  mime: z.string(),
  size: z.number().positive().max(100 * 1024 * 1024), // 100MB max
})

// Assessment schemas
export const createAssessmentSchema = z.object({
  classId: z.string().cuid(),
  title: z.string().min(1),
  items: z.array(z.object({
    type: z.literal('mcq'),
    question: z.string().min(1),
    options: z.array(z.string()).length(4),
    correctIndex: z.number().min(0).max(3),
    explanation: z.string().optional(),
  })),
})

// Meeting schemas
export const createMeetingSchema = z.object({
  classId: z.string().cuid(),
  title: z.string().min(1),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
})

// AI chat schemas
export const aiChatSchema = z.object({
  classId: z.string().cuid(),
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string(),
  })),
})

// Message schemas
export const sendMessageSchema = z.object({
  classId: z.string().cuid(),
  content: z.string().min(1).max(1000),
})