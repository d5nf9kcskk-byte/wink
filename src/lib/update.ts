// Updates ride on the service worker (sw.ts skips waiting and claims the page), so a new
// version takes over as soon as it installs; the page just needs a reload to show it.
const KEY = 'wink.autoUpdate'
const sw = typeof navigator !== 'undefined' && 'serviceWorker' in navigator ? navigator.serviceWorker : null
// Without a controller at load this is a first visit, and the first claim isn't an update.
const hadController = !!sw?.controller
let ready = false
const waiters = new Set<() => void>()

sw?.addEventListener('controllerchange', () => {
  if (!hadController) return
  ready = true
  waiters.forEach((w) => w())
  waiters.clear()
})

export function getAutoUpdate(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export function setAutoUpdate(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    /* private mode: the choice lasts this visit only */
  }
}

/** True once a newer Wink has taken over this page and a restart will show it. */
export function updateReady() {
  return ready
}

/** Asks the server for a newer Wink and waits for it to install. */
export async function checkForUpdate(): Promise<'ready' | 'latest' | 'unsupported'> {
  if (ready) return 'ready'
  const reg = await sw?.getRegistration()
  if (!reg) return 'unsupported'
  await reg.update()
  if (!reg.installing && !reg.waiting) return ready ? 'ready' : 'latest'
  await new Promise<void>((resolve) => {
    waiters.add(resolve)
    setTimeout(resolve, 20_000) // a stuck install shouldn't leave the button spinning
  })
  return ready ? 'ready' : 'latest'
}

/** On open, and each time the tab comes back into view: look for a newer Wink and, if the setting is on, switch to it. */
export function initUpdates() {
  if (!sw || !getAutoUpdate()) return
  // Desktop tabs stay open for days and hash routing never navigates, so the browser never re-checks on its own.
  let shownAt = 0
  const check = () => {
    shownAt = performance.now()
    if (ready) return location.reload() // found while the tab was hidden: switch now, before the reader starts anything
    sw.ready.then((reg) => reg.update()).catch(() => {})
  }
  // ponytail: only reload within 15s of opening or returning so a slow check can't yank a reader mid-session; later finds wait for the next return.
  sw.addEventListener('controllerchange', () => {
    if (hadController && (document.hidden || performance.now() - shownAt < 15_000)) location.reload()
  })
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) check()
  })
  check()
}
