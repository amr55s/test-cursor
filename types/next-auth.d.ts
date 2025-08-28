import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
      role: 'INSTRUCTOR' | 'STUDENT'
    }
  }

  interface User {
    role: 'INSTRUCTOR' | 'STUDENT'
  }
}