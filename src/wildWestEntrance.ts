type StartViewTransition = (
  updateCallback: () => void | Promise<void>,
) => {
  ready: Promise<void>
  finished: Promise<void>
}

type WildWestWindow = Window &
  typeof globalThis & {
    __wwSkip?: boolean
    __wwEntrancePlayed?: boolean
  }

const config = {
  engine: 'view-transition',
  preset: { name: 'saloonDoor' },
  motion: {
    mode: 'normal' as 'normal' | 'cinematic',
    disableInReducedMotion: true,
    reducedMotionDurationMs: 120,
  },
  durationsMs: {
    base: 750,
    cinematic: 1100,
  },
  easing: {
    entrance: 'cubic-bezier(0.22, 1, 0.36, 1)',
    hinge: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  },
  a11y: {
    skipAnimationsStorageKey: 'ww_skipAnimations',
    focusRestoreSelector: 'main h1, [data-ww-focus]',
  },
  performanceBudget: {
    maxEntranceMs: 1100,
  },
} as const

function getRoot() {
  return document.documentElement
}

function getWildWestWindow() {
  return window as WildWestWindow
}

function getStartViewTransition(): StartViewTransition | null {
  const candidate = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition
  return typeof candidate === 'function' ? candidate.bind(document) : null
}

function getMotionQuery() {
  return window.matchMedia('(prefers-reduced-motion: reduce)')
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  return Promise.race([promise, wait(timeoutMs)])
}

export function readWildWestSkipAnimations() {
  if (typeof window === 'undefined') return false

  const override = getWildWestWindow().__wwSkip
  if (typeof override === 'boolean') return override

  try {
    return window.localStorage.getItem(config.a11y.skipAnimationsStorageKey) === 'true'
  } catch (_) {
    return false
  }
}

function getEffectiveDurationMs(skipAnimations: boolean, prefersReducedMotion: boolean) {
  if (skipAnimations || (prefersReducedMotion && config.motion.disableInReducedMotion)) return 0

  if (prefersReducedMotion) return config.motion.reducedMotionDurationMs

  const duration = config.motion.mode === 'cinematic' ? config.durationsMs.cinematic : config.durationsMs.base
  return Math.min(duration, config.performanceBudget.maxEntranceMs)
}

function syncA11yFlags(onSkipChange?: (enabled: boolean) => void) {
  const root = getRoot()
  const skipAnimations = readWildWestSkipAnimations()
  const prefersReducedMotion = getMotionQuery().matches
  const effectiveDurationMs = getEffectiveDurationMs(skipAnimations, prefersReducedMotion)
  const supportsViewTransition = Boolean(getStartViewTransition())

  root.toggleAttribute('data-ww-skip-animations', skipAnimations)
  root.toggleAttribute('data-ww-reduced-motion', prefersReducedMotion)
  root.setAttribute('data-ww-engine', supportsViewTransition ? config.engine : 'css-only')
  root.style.setProperty('--ww-duration', `${effectiveDurationMs}ms`)
  root.style.setProperty('--ww-ease-entrance', config.easing.entrance)
  root.style.setProperty('--ww-ease-hinge', config.easing.hinge)

  onSkipChange?.(skipAnimations)

  return { skipAnimations, prefersReducedMotion, effectiveDurationMs, supportsViewTransition }
}

function isNaturallyFocusable(element: HTMLElement) {
  return /^(a|button|input|select|textarea)$/i.test(element.tagName) || element.hasAttribute('tabindex')
}

function restoreFocus() {
  const target =
    document.querySelector<HTMLElement>(config.a11y.focusRestoreSelector) ||
    document.querySelector<HTMLElement>('main') ||
    document.body

  if (target !== document.body && !isNaturallyFocusable(target)) {
    target.setAttribute('tabindex', '-1')
    target.setAttribute('data-ww-managed-focus', '')
  }

  target.focus({ preventScroll: true })
}

function completeEntrance() {
  const root = getRoot()
  root.setAttribute('data-ww-entrance', 'complete')
  root.removeAttribute('data-ww-transitioning')

  window.setTimeout(() => {
    if (root.getAttribute('data-ww-entrance') === 'complete') {
      root.removeAttribute('data-ww-entrance')
    }
  }, 140)
}

async function playEntrance(onSkipChange?: (enabled: boolean) => void) {
  const wwWindow = getWildWestWindow()
  if (wwWindow.__wwEntrancePlayed) return

  const root = getRoot()
  const state = syncA11yFlags(onSkipChange)

  wwWindow.__wwEntrancePlayed = true

  if (!root.hasAttribute('data-ww-entrance')) {
    root.setAttribute('data-ww-entrance', 'pending')
  }

  if (state.effectiveDurationMs === 0) {
    completeEntrance()
    restoreFocus()
    return
  }

  root.setAttribute('data-ww-transitioning', 'entrance')

  if (state.supportsViewTransition) {
    try {
      const transition = getStartViewTransition()?.(() => {
        root.setAttribute('data-ww-entrance', 'playing')
      })

      if (transition) {
        await withTimeout(transition.ready, 800)
        await Promise.allSettled([
          withTimeout(transition.finished, state.effectiveDurationMs + 240),
          wait(state.effectiveDurationMs + 80),
        ])
        completeEntrance()
        restoreFocus()
        return
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('Wild West entrance fell back to CSS-only.', error)
      }
    }
  }

  root.setAttribute('data-ww-engine', 'css-only')
  root.setAttribute('data-ww-entrance', 'playing')
  await wait(state.effectiveDurationMs + 120)
  completeEntrance()
  restoreFocus()
}

export function setWildWestSkipAnimations(enabled: boolean) {
  getWildWestWindow().__wwSkip = enabled

  try {
    window.localStorage.setItem(config.a11y.skipAnimationsStorageKey, String(enabled))
  } catch (_) {
    // Storage can be unavailable in hardened browser contexts; the window override still works.
  }

  syncA11yFlags()

  if (enabled) {
    completeEntrance()
  }
}

export function initWildWestEntrance(onSkipChange?: (enabled: boolean) => void) {
  if (typeof window === 'undefined') return () => {}

  const motionQuery = getMotionQuery()
  const handleMotionChange = () => {
    const state = syncA11yFlags(onSkipChange)
    if (state.effectiveDurationMs === 0) completeEntrance()
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === config.a11y.skipAnimationsStorageKey) handleMotionChange()
  }

  handleMotionChange()

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      void playEntrance(onSkipChange)
    })
  })

  motionQuery.addEventListener('change', handleMotionChange)
  window.addEventListener('storage', handleStorage)

  return () => {
    motionQuery.removeEventListener('change', handleMotionChange)
    window.removeEventListener('storage', handleStorage)
  }
}
