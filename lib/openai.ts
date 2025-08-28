import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export const systemPrompts = {
  summarization: `You are an AI assistant helping with classroom management. 
Given class files and recent messages, generate a concise summary and 5 key takeaways.
Focus on learning objectives, important concepts, and actionable insights.
Format your response in markdown with clear sections.`,

  assessment: `You are an AI assistant creating educational assessments.
Generate 5 multiple-choice questions based on the class context provided.
Each question should have 4 options with only 1 correct answer.
Return a JSON array with this structure:
[{
  "question": "Question text",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correctIndex": 0,
  "explanation": "Brief explanation of the correct answer"
}]`,

  meeting: `You are an AI assistant helping with meeting management.
For agenda creation: Generate a structured 30-minute agenda with bullet points and action items.
For recap: Summarize key decisions, action items, and next steps from the meeting notes provided.
Format your response in markdown with clear sections.`,
}

export async function generateAIResponse(
  prompt: string,
  systemPrompt: string,
  context?: string
): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured')
  }

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
  ]

  if (context) {
    messages.push({ role: 'system', content: `Context: ${context}` })
  }

  messages.push({ role: 'user', content: prompt })

  const completion = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages,
    temperature: 0.7,
    max_tokens: 1000,
  })

  return completion.choices[0]?.message?.content || 'No response generated'
}