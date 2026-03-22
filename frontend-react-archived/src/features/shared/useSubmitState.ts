import { useState } from 'react'

export function useSubmitState() {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  async function submit<T>(work: () => Promise<T>, successMessage?: string): Promise<T | null> {
    setSubmitting(true)
    setError(null)
    setSuccess(null)
    try {
      const result = await work()
      if (successMessage) {
        setSuccess(successMessage)
      }
      return result
    } catch (err) {
      setError(err instanceof Error ? err.message : 'The request could not be completed.')
      return null
    } finally {
      setSubmitting(false)
    }
  }

  return { submitting, error, success, setError, setSuccess, submit }
}
