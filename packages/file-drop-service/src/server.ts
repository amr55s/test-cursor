import Fastify from 'fastify'
import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import { z } from 'zod'
import { S3Client } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { PutObjectCommand } from '@aws-sdk/client-s3'
import { v4 as uuidv4 } from 'uuid'

const fastify = Fastify({ logger: true })

// S3 Client
const s3Client = new S3Client({
  region: process.env.S3_REGION || 'us-east-1',
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID!,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
})

// Schemas
const signRequestSchema = z.object({
  classId: z.string().cuid(),
  fileName: z.string().min(1).max(255),
  contentType: z.string().min(1),
  fileSize: z.number().positive().max(100 * 1024 * 1024), // 100MB max
})

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/zip',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/gif',
  'video/mp4',
  'video/webm',
]

// Plugins
fastify.register(cors, {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
})

fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
})

fastify.register(multipart, {
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  },
})

// Health check
fastify.get('/health', async (request, reply) => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// Sign upload URL
fastify.post('/sign', async (request, reply) => {
  try {
    // Verify internal service token
    const authHeader = request.headers.authorization
    if (!authHeader || authHeader !== `Bearer ${process.env.INTERNAL_SERVICE_TOKEN}`) {
      return reply.status(401).send({ error: 'Unauthorized' })
    }

    const body = signRequestSchema.parse(request.body)
    const { classId, fileName, contentType, fileSize } = body

    // Validate file type
    if (!ALLOWED_FILE_TYPES.includes(contentType)) {
      return reply.status(400).send({ error: 'File type not allowed' })
    }

    // Generate unique key
    const fileExtension = fileName.split('.').pop()
    const key = `classes/${classId}/${uuidv4()}.${fileExtension}`

    // Generate presigned URL
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!,
      Key: key,
      ContentType: contentType,
      ContentLength: fileSize,
    })

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 })

    return {
      uploadUrl: signedUrl,
      key,
      expiresIn: 3600,
    }
  } catch (error) {
    fastify.log.error(error)
    
    if (error instanceof z.ZodError) {
      return reply.status(400).send({ error: 'Invalid request data', details: error.errors })
    }
    
    return reply.status(500).send({ error: 'Internal server error' })
  }
})

// Webhook for upload completion (optional)
fastify.post('/webhook', async (request, reply) => {
  try {
    // Verify internal service token
    const authHeader = request.headers.authorization
    if (!authHeader || authHeader !== `Bearer ${process.env.INTERNAL_SERVICE_TOKEN}`) {
      return reply.status(401).send({ error: 'Unauthorized' })
    }

    // This would handle S3 event notifications
    // For MVP, we'll just acknowledge the webhook
    fastify.log.info('Upload webhook received', request.body)
    
    return { status: 'acknowledged' }
  } catch (error) {
    fastify.log.error(error)
    return reply.status(500).send({ error: 'Internal server error' })
  }
})

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001')
    const host = process.env.HOST || '0.0.0.0'
    
    await fastify.listen({ port, host })
    console.log(`File Drop Service running on http://${host}:${port}`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()