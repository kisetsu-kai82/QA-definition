import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Project, Analysis, TestPerspective } from './types'

type Store = {
  projects: Project[]
  addProject: (project: Omit<Project, 'id' | 'createdAt' | 'analyses'>) => string
  updateProject: (id: string, updates: Partial<Pick<Project, 'name' | 'description'>>) => void
  deleteProject: (id: string) => void
  addAnalysis: (projectId: string, analysis: Omit<Analysis, 'id' | 'createdAt'>) => string
  updatePerspective: (projectId: string, analysisId: string, perspectiveId: string, updates: Partial<TestPerspective>) => void
  getProject: (id: string) => Project | undefined
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      projects: [],

      addProject: (project) => {
        const id = crypto.randomUUID()
        set((state) => ({
          projects: [
            ...state.projects,
            { ...project, id, createdAt: new Date().toISOString(), analyses: [] },
          ],
        }))
        return id
      },

      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        }))
      },

      deleteProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
        }))
      },

      addAnalysis: (projectId, analysis) => {
        const id = crypto.randomUUID()
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  analyses: [
                    ...p.analyses,
                    { ...analysis, id, createdAt: new Date().toISOString() },
                  ],
                }
              : p
          ),
        }))
        return id
      },

      updatePerspective: (projectId, analysisId, perspectiveId, updates) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  analyses: p.analyses.map((a) =>
                    a.id === analysisId
                      ? {
                          ...a,
                          perspectives: a.perspectives.map((pv) =>
                            pv.id === perspectiveId ? { ...pv, ...updates } : pv
                          ),
                        }
                      : a
                  ),
                }
              : p
          ),
        }))
      },

      getProject: (id) => get().projects.find((p) => p.id === id),
    }),
    {
      name: 'qa-design-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
