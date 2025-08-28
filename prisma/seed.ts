import { PrismaClient } from '@prisma/client'
import { v4 as uuidv4 } from 'uuid'

const prisma = new PrismaClient()

async function main() {
  // Create instructor
  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@example.com' },
    update: {},
    create: {
      email: 'instructor@example.com',
      name: 'John Instructor',
      role: 'INSTRUCTOR',
    },
  })

  // Create students
  const student1 = await prisma.user.upsert({
    where: { email: 'student1@example.com' },
    update: {},
    create: {
      email: 'student1@example.com',
      name: 'Alice Student',
      role: 'STUDENT',
    },
  })

  const student2 = await prisma.user.upsert({
    where: { email: 'student2@example.com' },
    update: {},
    create: {
      email: 'student2@example.com',
      name: 'Bob Student',
      role: 'STUDENT',
    },
  })

  // Create class
  const classCode = Math.random().toString(36).substring(2, 8).toUpperCase()
  const inviteToken = uuidv4()
  
  const class1 = await prisma.class.create({
    data: {
      title: 'Introduction to Web Development',
      code: classCode,
      inviteToken,
      instructorId: instructor.id,
    },
  })

  // Enroll students
  await prisma.enrollment.createMany({
    data: [
      {
        userId: student1.id,
        classId: class1.id,
        role: 'STUDENT',
      },
      {
        userId: student2.id,
        classId: class1.id,
        role: 'STUDENT',
      },
    ],
  })

  // Create sample files
  await prisma.fileObject.createMany({
    data: [
      {
        classId: class1.id,
        key: 'sample-slides.pdf',
        name: 'Introduction Slides.pdf',
        size: 1024 * 1024,
        mime: 'application/pdf',
        uploadedBy: instructor.id,
      },
      {
        classId: class1.id,
        key: 'assignment1.docx',
        name: 'Assignment 1.docx',
        size: 512 * 1024,
        mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        uploadedBy: instructor.id,
      },
      {
        classId: class1.id,
        key: 'resources.zip',
        name: 'Course Resources.zip',
        size: 2 * 1024 * 1024,
        mime: 'application/zip',
        uploadedBy: instructor.id,
      },
    ],
  })

  // Create sample meeting
  await prisma.meeting.create({
    data: {
      classId: class1.id,
      title: 'Weekly Office Hours',
      startAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      endAt: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000), // Tomorrow + 1 hour
    },
  })

  // Create sample assessment
  await prisma.assessment.create({
    data: {
      classId: class1.id,
      title: 'HTML Basics Quiz',
      createdBy: instructor.id,
      items: [
        {
          type: 'mcq',
          question: 'What does HTML stand for?',
          options: [
            'HyperText Markup Language',
            'High Tech Modern Language',
            'Home Tool Markup Language',
            'Hyperlink and Text Markup Language'
          ],
          correctIndex: 0,
          explanation: 'HTML stands for HyperText Markup Language'
        }
      ],
    },
  })

  console.log('Database seeded successfully!')
  console.log(`Class code: ${classCode}`)
  console.log(`Invite token: ${inviteToken}`)
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })