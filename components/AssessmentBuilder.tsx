'use client'

import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Brain, CheckCircle, X } from 'lucide-react'

interface MCQItem {
  question: string
  options: string[]
  correctIndex: number
  explanation?: string
}

interface AssessmentBuilderProps {
  classId: string
  onSave: (assessment: { title: string; items: MCQItem[] }) => Promise<void>
  onCancel: () => void
}

export function AssessmentBuilder({ classId, onSave, onCancel }: AssessmentBuilderProps) {
  const [title, setTitle] = useState('')
  const [items, setItems] = useState<MCQItem[]>([
    {
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
      explanation: '',
    },
  ])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const addQuestion = () => {
    setItems([
      ...items,
      {
        question: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
      },
    ])
  }

  const removeQuestion = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateQuestion = (index: number, field: keyof MCQItem, value: any) => {
    const newItems = [...items]
    newItems[index] = { ...newItems[index], [field]: value }
    setItems(newItems)
  }

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const newItems = [...items]
    newItems[questionIndex].options[optionIndex] = value
    setItems(newItems)
  }

  const generateWithAI = async () => {
    if (!title.trim()) {
      alert('Please enter a title first')
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch('/api/ai/assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ classId, topic: title }),
      })

      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate assessment')
      }

      setItems(data.items)
    } catch (error) {
      console.error('AI generation failed:', error)
      alert(error instanceof Error ? error.message : 'Failed to generate assessment')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a title')
      return
    }

    const validItems = items.filter(item => 
      item.question.trim() && 
      item.options.every(opt => opt.trim())
    )

    if (validItems.length === 0) {
      alert('Please add at least one complete question')
      return
    }

    setIsSaving(true)
    try {
      await onSave({ title: title.trim(), items: validItems })
    } catch (error) {
      console.error('Save failed:', error)
      alert('Failed to save assessment')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle>Create Assessment</CardTitle>
          <CardDescription>
            Build a multiple-choice quiz for your students
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Assessment Title</Label>
            <Input
              id="title"
              placeholder="e.g., Chapter 1 Quiz"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={generateWithAI}
              disabled={!title.trim() || isGenerating}
              variant="outline"
            >
              <Brain className="h-4 w-4 mr-2" />
              {isGenerating ? 'Generating...' : 'Generate with AI'}
            </Button>
            <Button onClick={addQuestion} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <div className="space-y-4">
        {items.map((item, questionIndex) => (
          <Card key={questionIndex}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Question {questionIndex + 1}</CardTitle>
                {items.length > 1 && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => removeQuestion(questionIndex)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Question</Label>
                <Textarea
                  placeholder="Enter your question..."
                  value={item.question}
                  onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Options</Label>
                <div className="space-y-2">
                  {item.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center gap-2">
                      <Button
                        variant={item.correctIndex === optionIndex ? "default" : "outline"}
                        size="icon"
                        onClick={() => updateQuestion(questionIndex, 'correctIndex', optionIndex)}
                      >
                        {item.correctIndex === optionIndex ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <div className="w-4 h-4 border rounded-full" />
                        )}
                      </Button>
                      <Input
                        placeholder={`Option ${optionIndex + 1}`}
                        value={option}
                        onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
                        className="flex-1"
                      />
                      {item.correctIndex === optionIndex && (
                        <Badge className="bg-green-500">Correct</Badge>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Explanation (Optional)</Label>
                <Textarea
                  placeholder="Explain why this is the correct answer..."
                  value={item.explanation || ''}
                  onChange={(e) => updateQuestion(questionIndex, 'explanation', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Actions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Assessment'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}