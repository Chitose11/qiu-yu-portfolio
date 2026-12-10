import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { ParallaxStageContext } from './context'
import {
  DEFAULT_SCENE_TIMINGS,
  type ParallaxSceneTiming,
  type ParallaxStageContextValue,
  type PointerOffset,
  type SceneId,
} from './types'
import './parallax.css'

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0
  return value < 0 ? 0 : value > 1 ? 1 : value
}

function parseQueryFlags() {
  if (typeof window === 'undefined') {
    return { initialP: 0, hasQueryP: false, screenshotMode: false, queryReducedMotion: false }
  }
  const params = new URLSearchParams(window.location.search)
  const rawP = params.get('p')
  const parsedP = rawP !== null ? Number(rawP) : NaN
  const hasQueryP = rawP !== null && Number.isFinite(parsedP)
  const screenshotMode = params.get('screenshot') === '1' || params.get('screenshot') === 'true'
  const queryReducedMotion =
    params.get('reducedMotion') === '1' || params.get('reducedMotion') === 'true'

  return {
    initialP: hasQueryP ? clamp01(parsedP) : 0,
    hasQueryP,
    screenshotMode,
    queryReducedMotion,
  }
}

function resolveActiveScene(
  scenes: ParallaxSceneTiming[],
  p: number,
): ParallaxSceneTiming {
  if (scenes.length === 0) return DEFAULT_SCENE_TIMINGS[0]
  for (let i = 0; i < scenes.length; i++) {
    const s = scenes[i]
    const next = scenes[i + 1]
    if (!next) return s
    // For parting-shutters, keep dark-theme light ink while the dark bronze doors are closed,
    // flipping to the incoming daylight scene once the shutters have opened across the top corners.
    const isShutters =
      s.transitionOut === 'parting-shutters' || s.transitionOut === 'shutter-part'
    const ratio = isShutters ? 0.78 : 0.5
    const switchAt = s.outStart + (s.outEnd - s.outStart) * ratio
    if (p < switchAt) return s
  }
  return scenes[scenes.length - 1]
}

function isImageVisibleInStage(img: HTMLImageElement): boolean {
  if (img.closest('dialog:not([open])')) return false
  let cur: HTMLElement | null = img
  while (cur && cur !== document.body) {
    const cs = window.getComputedStyle(cur)
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') {
      return false
    }
    if (parseFloat(cs.opacity || '1') <= 0.01) return false
    cur = cur.parentElement
  }
  return true
}

function waitForVisibleImages(container: HTMLElement, timeoutMs: number): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img')).filter(isImageVisibleInStage)
  const pending = imgs.filter(img => !(img.complete && img.naturalWidth > 0))
  if (pending.length === 0) return Promise.resolve()

  return new Promise(resolve => {
    let settled = false
    let remaining = pending.length

    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      resolve()
    }

    const onDone = () => {
      remaining -= 1
      if (remaining <= 0) finish()
    }

    const timer = window.setTimeout(finish, timeoutMs)
    for (const img of pending) {
      if (img.complete) {
        onDone()
      } else {
        img.addEventListener('load', onDone, { once: true })
        img.addEventListener('error', onDone, { once: true })
      }
    }
  })
}

export interface ParallaxStageProps {
  scenes?: ParallaxSceneTiming[]
  /** Total vertical scroll runway in viewport heights (default: 660) */
  scrollHeightVh?: number
  /** Optional minimal corner chrome rendered above scenes inside the fixed viewport */
  chrome?: ReactNode
  /** Optional list of offscreen layer image URLs to warm-decode after Beat 0 boots */
  warmDecodeUrls?: string[]
  /** Optional subtle label displayed inside #stage-loader during initial boot */
  loaderLabel?: string
  /** Callback invoked when progress or active scene changes */
  onProgressChange?: (progress: number, activeScene: ParallaxSceneTiming) => void
  children: ReactNode
}

export function ParallaxStage({
  scenes = DEFAULT_SCENE_TIMINGS,
  scrollHeightVh = 660,
  chrome,
  warmDecodeUrls,
  loaderLabel = '邱宇 · 作品集加载中',
  onProgressChange,
  children,
}: ParallaxStageProps) {
  const flags = useMemo(() => parseQueryFlags(), [])
  const [mediaReducedMotion, setMediaReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const reducedMotion = flags.queryReducedMotion || mediaReducedMotion
  const screenshotMode = flags.screenshotMode

  const [progress, setProgress] = useState<number>(() => flags.initialP)
  const [pointer, setPointer] = useState<PointerOffset>({ x: 0, y: 0 })
  const [bootReady, setBootReady] = useState<boolean>(() => screenshotMode)

  const viewportRef = useRef<HTMLDivElement | null>(null)
  const targetPRef = useRef<number>(flags.initialP)
  const currentPRef = useRef<number>(flags.initialP)
  const scrollRafRef = useRef<number | null>(null)

  const pointerTargetRef = useRef<PointerOffset>({ x: 0, y: 0 })
  const pointerCurrentRef = useRef<PointerOffset>({ x: 0, y: 0 })
  const pointerRafRef = useRef<number | null>(null)

  // Listen to prefers-reduced-motion media query dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setMediaReducedMotion(event.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // Helper to compute max scrollable distance
  const getMaxScroll = useCallback(() => {
    return Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  }, [])

  // Apply initial ?p= scroll position once layout mounts
  useEffect(() => {
    if (!flags.hasQueryP) return
    const targetP = flags.initialP
    targetPRef.current = targetP
    currentPRef.current = targetP
    setProgress(targetP)
    const maxScroll = getMaxScroll()
    window.scrollTo({ top: Math.round(targetP * maxScroll), behavior: 'auto' })
  }, [flags.hasQueryP, flags.initialP, getMaxScroll])

  // Continuous reversible scroll progress tracking
  useEffect(() => {
    if (screenshotMode) {
      // Deterministic lock in screenshot mode
      targetPRef.current = flags.initialP
      currentPRef.current = flags.initialP
      setProgress(flags.initialP)
      return
    }

    const tick = () => {
      scrollRafRef.current = null
      const target = targetPRef.current
      const cur = currentPRef.current
      if (reducedMotion) {
        if (Math.abs(target - cur) > 0.00001) {
          currentPRef.current = target
          setProgress(target)
        }
        return
      }
      const delta = target - cur
      if (Math.abs(delta) < 0.0002) {
        if (cur !== target) {
          currentPRef.current = target
          setProgress(target)
        }
        return
      }
      const next = cur + delta * 0.18
      currentPRef.current = next
      setProgress(next)
      scrollRafRef.current = window.requestAnimationFrame(tick)
    }

    const syncFromScroll = () => {
      const maxScroll = getMaxScroll()
      const nextTarget = clamp01(window.scrollY / maxScroll)
      targetPRef.current = nextTarget
      if (reducedMotion) {
        currentPRef.current = nextTarget
        setProgress(nextTarget)
      } else if (scrollRafRef.current === null) {
        scrollRafRef.current = window.requestAnimationFrame(tick)
      }
    }

    // Sync once on mount unless locked by ?p=
    if (!flags.hasQueryP) {
      syncFromScroll()
    }

    window.addEventListener('scroll', syncFromScroll, { passive: true })
    window.addEventListener('resize', syncFromScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', syncFromScroll)
      window.removeEventListener('resize', syncFromScroll)
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current)
        scrollRafRef.current = null
      }
    }
  }, [flags.hasQueryP, flags.initialP, getMaxScroll, reducedMotion, screenshotMode])

  // Subtle desktop fine-pointer parallax (disabled on touch, reducedMotion, screenshotMode)
  useEffect(() => {
    if (reducedMotion || screenshotMode) {
      pointerTargetRef.current = { x: 0, y: 0 }
      pointerCurrentRef.current = { x: 0, y: 0 }
      setPointer({ x: 0, y: 0 })
      return
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches
    if (!finePointer) return

    const stepPointer = () => {
      pointerRafRef.current = null
      const cur = pointerCurrentRef.current
      const tgt = pointerTargetRef.current
      const dx = tgt.x - cur.x
      const dy = tgt.y - cur.y
      if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) {
        pointerCurrentRef.current = { x: tgt.x, y: tgt.y }
        setPointer({ x: tgt.x, y: tgt.y })
        return
      }
      const next = { x: cur.x + dx * 0.12, y: cur.y + dy * 0.12 }
      pointerCurrentRef.current = next
      setPointer(next)
      pointerRafRef.current = window.requestAnimationFrame(stepPointer)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
      pointerTargetRef.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      }
      if (pointerRafRef.current === null) {
        pointerRafRef.current = window.requestAnimationFrame(stepPointer)
      }
    }

    const onPointerLeave = () => {
      pointerTargetRef.current = { x: 0, y: 0 }
      if (pointerRafRef.current === null) {
        pointerRafRef.current = window.requestAnimationFrame(stepPointer)
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerLeave)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current)
        pointerRafRef.current = null
      }
    }
  }, [reducedMotion, screenshotMode])

  // Boot loader gating (img.complete && naturalWidth > 0) + deterministic #screenshot-ready hook
  useEffect(() => {
    let cancelled = false
    const stageEl = viewportRef.current

    const boot = async () => {
      // Allow React children to mount and apply visibility states for the initial p
      await new Promise<void>(r => window.requestAnimationFrame(() => r()))
      if (cancelled) return

      if (stageEl) {
        await waitForVisibleImages(stageEl, screenshotMode ? 12000 : 3500)
      }
      if (cancelled) return

      if (document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready
        } catch {
          // Ignore font load rejection and continue
        }
      }
      if (cancelled) return

      // Two rAF ticks so browser layout & composited transforms have settled
      await new Promise<void>(r =>
        window.requestAnimationFrame(() => window.requestAnimationFrame(() => r())),
      )
      if (cancelled) return

      setBootReady(true)
      document.body.id = 'screenshot-ready'
    }

    void boot()
    return () => {
      cancelled = true
      if (document.body.id === 'screenshot-ready') {
        document.body.removeAttribute('id')
      }
    }
  }, [screenshotMode])

  // Asynchronously warm-decode offscreen 4K layers after Beat 0 boots
  useEffect(() => {
    if (!bootReady || screenshotMode || !warmDecodeUrls || warmDecodeUrls.length === 0) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      for (const url of warmDecodeUrls) {
        if (cancelled || !url) continue
        const img = new Image()
        img.src = url
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {
            // Safe ignore if browser aborts offscreen warm decode
          })
        }
      }
    }, 220)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [bootReady, screenshotMode, warmDecodeUrls])

  const activeScene = useMemo(() => resolveActiveScene(scenes, progress), [scenes, progress])

  useEffect(() => {
    onProgressChange?.(progress, activeScene)
  }, [progress, activeScene, onProgressChange])

  const scrollToProgress = useCallback(
    (targetP: number, instant = false) => {
      const clamped = clamp01(targetP)
      const maxScroll = getMaxScroll()
      const useInstant = instant || reducedMotion || screenshotMode
      if (useInstant) {
        targetPRef.current = clamped
        currentPRef.current = clamped
        setProgress(clamped)
      }
      window.scrollTo({
        top: Math.round(clamped * maxScroll),
        behavior: useInstant ? 'auto' : 'smooth',
      })
    },
    [getMaxScroll, reducedMotion, screenshotMode],
  )

  const scrollToScene = useCallback(
    (sceneId: SceneId, instant = false) => {
      const target = scenes.find(s => s.id === sceneId)
      if (!target) return
      const beatP =
        target.id === 'cover'
          ? 0
          : target.inEnd + Math.max(0, target.outStart - target.inEnd) * 0.25
      scrollToProgress(beatP, instant)
    },
    [scenes, scrollToProgress],
  )

  const contextValue = useMemo<ParallaxStageContextValue>(
    () => ({
      progress,
      activeScene,
      activeTheme: activeScene.theme,
      pointer,
      reducedMotion,
      screenshotMode,
      bootReady,
      scrollToProgress,
      scrollToScene,
      scenes,
    }),
    [
      progress,
      activeScene,
      pointer,
      reducedMotion,
      screenshotMode,
      bootReady,
      scrollToProgress,
      scrollToScene,
      scenes,
    ],
  )

  return (
    <ParallaxStageContext.Provider value={contextValue}>
      <div
        className="px-root"
        data-scene={activeScene.id}
        data-theme={activeScene.theme}
        data-reduced-motion={reducedMotion ? 'true' : 'false'}
      >
        {/* Scroll-height runway driving continuous 0..1 progress */}
        <div
          className="px-spacer"
          style={{ height: `${scrollHeightVh}vh` }}
          aria-hidden="true"
        />

        {/* Fixed full-viewport stage (avoids HiDPI sticky clip bugs) */}
        <div ref={viewportRef} className="px-viewport">
          {children}
          {chrome}
        </div>

        {/* Boot loader: gated on Beat-0 visible img.complete && naturalWidth > 0 */}
        <div
          id="stage-loader"
          className={[
            'px-loader',
            screenshotMode ? 'px-loader--hidden' : '',
            bootReady ? 'px-loader--ready' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          aria-hidden={bootReady || screenshotMode ? 'true' : undefined}
        >
          <div className="px-loader__inner">
            <span>{loaderLabel}</span>
            <span className="px-loader__line" aria-hidden="true" />
          </div>
        </div>
      </div>
    </ParallaxStageContext.Provider>
  )
}
