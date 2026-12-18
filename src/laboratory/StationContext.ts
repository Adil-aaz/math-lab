import { createContext, type RefObject } from 'react'
import type { Point, View } from './types'

export type CameraSnapshot = { position: Point; zoom: number; view: View | null }
type StationState = { active: boolean; flat: boolean; camera?: RefObject<CameraSnapshot | null> }

// Скрытая станция сохраняет состояние React, но освобождает свой WebGL-холст.
export const StationContext = createContext<StationState>({ active: true, flat: false })
