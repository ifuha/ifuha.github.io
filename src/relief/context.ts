import { createContext } from 'react'

/** Opens the 3D view of the page. */
export const ReliefContext = createContext<() => void>(() => {})
