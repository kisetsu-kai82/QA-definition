export type InputType = 'requirements' | 'user-story' | 'bug'
export type Category = 'functional' | 'edge-case' | 'error' | 'non-functional'
export type Priority = 'high' | 'medium' | 'low'

export type Project = {
  id: string
  name: string
  description: string
  createdAt: string
  analyses: Analysis[]
}

export type Analysis = {
  id: string
  projectId: string
  inputType: InputType
  inputText: string
  perspectives: TestPerspective[]
  createdAt: string
}

export type TestPerspective = {
  id: string
  category: Category
  title: string
  description: string
  priority: Priority
  checked: boolean
}
