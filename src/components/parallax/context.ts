import { createContext, useContext } from 'react'
import type { ParallaxStageContextValue } from './types'

export const ParallaxStageContext = createContext<ParallaxStageContextValue | null>(null)

export function useParallaxStage(): ParallaxStageContextValue {
  const ctx = useContext(ParallaxStageContext)
  if (!ctx) {
    throw new Error('useParallaxStage must be used within a <ParallaxStage>')
  }
  return ctx
}
