'use client'

import { useEffect, useRef, useState } from 'react'

// Where the keyboard and a screen reader go while a form is used: to the field
// that needs attention, and to the confirmation that replaces the form.
export function useFormFocus(done) {
  const formRef = useRef(null)
  const doneRef = useRef(null)
  const [problem, setProblem] = useState(null)

  useEffect(() => {
    if (done) doneRef.current?.focus()
  }, [done])

  useEffect(() => {
    if (problem?.field) formRef.current?.elements.namedItem(problem.field)?.focus()
  }, [problem])

  const errorId = 'form-problem'
  const marks = (field) =>
    problem?.field === field ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}

  return { formRef, doneRef, problem, setProblem, marks, errorId }
}
