// Each editor owns a snapshot. Never replace an unreadable or externally changed save.
export function openSave<T>(
  key: string,
  fallback: T,
  valid: (value: T) => boolean,
  notify: (message: string) => void,
) {
  let previous: string | null = null,
    issue: string | undefined
  let value = fallback
  try {
    previous = localStorage.getItem(key)
    if (previous !== null) {
      const parsed = JSON.parse(previous)
      if (!valid(parsed)) throw Error('Invalid layout')
      value = parsed
    }
  } catch {
    issue = 'Saved data could not be read.'
  }
  function warn() {
    notify(
      issue +
        ' Saving paused for ' +
        (key.endsWith('-ceiling') ? 'ceiling' : key.endsWith('-paint') ? 'wall paint' : 'furniture') +
        '. Reload to read the stored version.',
    )
  }
  if (issue) warn()
  function write(next: T) {
    if (issue) {
      warn()
      return
    }
    const raw = JSON.stringify(next)
    if (raw === previous) return
    try {
      if (localStorage.getItem(key) !== previous) {
        issue = 'Another tab changed this layout.'
        warn()
        return
      }
      localStorage.setItem(key, raw)
      previous = raw
      return true
    } catch {
      issue = 'Storage unavailable or full.'
      warn()
    }
  }
  return { value, write }
}
