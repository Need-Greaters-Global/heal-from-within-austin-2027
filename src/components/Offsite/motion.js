'use client'

import { useSyncExternalStore } from 'react'

// Whether the films and the logo on the front page may move. One switch for all
// of them: they start by themselves, so there has to be a way to stop them.
let moving = true
const listeners = new Set()

export function setMoving(next) {
  moving = next
  listeners.forEach((listener) => listener())
}

export const isMoving = () => moving

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useMoving() {
  return useSyncExternalStore(subscribe, isMoving, () => true)
}
