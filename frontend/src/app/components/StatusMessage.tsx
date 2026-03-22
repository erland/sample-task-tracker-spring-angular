type StatusMessageProps = {
  title: string
  message: string
  tone?: 'info' | 'error' | 'success'
}

export function StatusMessage({ title, message, tone = 'info' }: StatusMessageProps) {
  const toneClass = tone === 'error' ? 'status-message-error' : tone === 'success' ? 'status-message-success' : ''
  return (
    <section className={`status-message ${toneClass}`.trim()}>
      <h3>{title}</h3>
      <p>{message}</p>
    </section>
  )
}
