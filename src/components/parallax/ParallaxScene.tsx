import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useParallaxStage } from './context'
import type {
  LayerAnchor,
  ParallaxSceneTiming,
  SceneLayerSources,
  TransitionKind,
} from './types'

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function normalizeTransition(kind?: TransitionKind): TransitionKind {
  if (!kind) return 'none'
  if (kind === 'shutter-part') return 'parting-shutters'
  return kind
}

/**
 * Asymmetric edge-clamp for edge-anchored RGBA cutouts:
 * - Clamps INWARD travel to <= 2.4% (comfortably inside the 8% stage overscan)
 *   so cut image borders can never enter the viewport.
 * - Allows unrestricted OUTWARD tucking because inner-facing edges are transparent.
 */
function clampAnchoredOffset(
  txPct: number,
  tyPct: number,
  anchor: LayerAnchor = 'bottom',
  inwardLimit = 2.4,
): { tx: number; ty: number } {
  let tx = txPct
  let ty = tyPct

  switch (anchor) {
    case 'bottom':
      tx = clamp(tx, -inwardLimit, inwardLimit)
      ty = Math.max(ty, -inwardLimit)
      break
    case 'top':
      tx = clamp(tx, -inwardLimit, inwardLimit)
      ty = Math.min(ty, inwardLimit)
      break
    case 'left':
      tx = Math.min(tx, inwardLimit)
      ty = clamp(ty, -inwardLimit, inwardLimit)
      break
    case 'right':
      tx = Math.max(tx, -inwardLimit)
      ty = clamp(ty, -inwardLimit, inwardLimit)
      break
    case 'bottom-left':
      tx = Math.min(tx, inwardLimit)
      ty = Math.max(ty, -inwardLimit)
      break
    case 'bottom-right':
      tx = Math.max(tx, -inwardLimit)
      ty = Math.max(ty, -inwardLimit)
      break
    case 'top-left':
      tx = Math.min(tx, inwardLimit)
      ty = Math.min(ty, inwardLimit)
      break
    case 'top-right':
      tx = Math.max(tx, -inwardLimit)
      ty = Math.min(ty, inwardLimit)
      break
    case 'aperture':
    case 'flanks':
    case 'center':
    default:
      tx = clamp(tx, -inwardLimit, inwardLimit)
      ty = clamp(ty, -inwardLimit, inwardLimit)
      break
  }

  return { tx, ty }
}

/**
 * Computes exact lateral-wipe translation and 16:9 seam center (%) so the
 * incoming scene's clip-path edge stays locked dead-center inside the solid
 * opaque vertical spine across 16:10, 16:9, and portrait mobile viewports.
 */
function computeLateralWipe(
  t: number,
  spineBand: readonly [number, number] = [0.38, 0.62],
) {
  const [xStart, xEnd] = spineBand
  const cx = (xStart + xEnd) * 0.5
  const txStartPct = (1 - xStart + 0.04) * 100
  const txEndPct = -(xEnd + 0.04) * 100
  const eased = easeInOutCubic(t)
  const wipeTxPct = txStartPct + (txEndPct - txStartPct) * eased
  const seamPct = cx * 100 + wipeTxPct
  return { wipeTxPct, seamPct, eased }
}

export interface ParallaxSceneProps {
  timing: ParallaxSceneTiming
  layers: SceneLayerSources
  /** Deterministic scene index (0..N-1) controlling stacking order */
  index: number
  /**
   * Optional monumental cover title rendered INSIDE the shared 16:9 layer stack
   * at z-index: 2 — sandwiched between z-scene (z1) and z-mid / z-near (z3 / z4).
   */
  titleSlot?: ReactNode
  /**
   * Optional soft, generously feathered radial contrast veil behind copy.
   * Defaults to 'none' (natural negative-space contrast first).
   */
  copySafeVeil?: 'none' | 'left' | 'right' | 'center' | 'bottom'
  /** Optional custom radial veil rgba tint */
  veilColor?: string
  /** Optional depth multipliers for within-scene travel */
  midDepth?: number
  nearDepth?: number
  className?: string
  contentClassName?: string
  children?: ReactNode
}

export function ParallaxScene({
  timing,
  layers,
  index,
  titleSlot,
  copySafeVeil = 'none',
  veilColor,
  midDepth = 1,
  nearDepth = 1,
  className,
  contentClassName,
  children,
}: ParallaxSceneProps) {
  const { progress, pointer, reducedMotion, scenes } = useParallaxStage()
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [wipeFailed, setWipeFailed] = useState(false)
  const [shutterLeftFailed, setShutterLeftFailed] = useState(false)
  const [shutterRightFailed, setShutterRightFailed] = useState(false)

  const prevScene = index > 0 ? scenes[index - 1] : undefined
  const transitionIn = normalizeTransition(timing.transitionIn ?? prevScene?.transitionOut)
  const transitionOut = normalizeTransition(timing.transitionOut)

  const hasIn = timing.inEnd > timing.inStart
  const hasOut = timing.outEnd > timing.outStart

  const inTransitionIn = hasIn && progress > timing.inStart && progress < timing.inEnd
  const inTransitionOut = hasOut && progress > timing.outStart && progress < timing.outEnd

  const tIn = hasIn
    ? clamp01((progress - timing.inStart) / (timing.inEnd - timing.inStart))
    : 1
  const tOut = hasOut
    ? clamp01((progress - timing.outStart) / (timing.outEnd - timing.outStart))
    : 0

  // Strict zero-pre-activation-flash visibility & 100%-occluded culling
  let isSceneVisible = true
  if (reducedMotion) {
    if (hasIn && tIn < 0.5) isSceneVisible = false
    if (hasOut && tOut >= 0.5) isSceneVisible = false
  } else {
    if (hasIn) {
      if (transitionIn === 'parting-shutters') {
        if (tIn < 0.5) isSceneVisible = false
      } else if (progress <= timing.inStart) {
        // Strictly culled at start - 0.001 AND exact start boundary
        isSceneVisible = false
      }
    }
    if (hasOut) {
      if (transitionOut === 'parting-shutters') {
        if (tOut >= 0.5) isSceneVisible = false
      } else if (progress >= timing.outEnd) {
        // Culled once 100% occluded by next scene
        isSceneVisible = false
      }
    }
  }

  // Normalized progress inside this scene's reading beat [0..1]
  const beatSpan = Math.max(0.001, timing.outStart - timing.inEnd)
  const beatP = clamp01((progress - timing.inEnd) / beatSpan)
  const beatCentered = beatP - 0.5

  // --------------------------------------------------------------------------
  // Incoming Transition Clip-Path & Arrival Momentum (strictly one-way, opacity 1)
  // --------------------------------------------------------------------------
  let outerClipPath: string | undefined
  let stageClipPath: string | undefined
  let arrivalPanX = 0
  let arrivalPanY = 0
  let arrivalScaleBoost = 0

  if (!reducedMotion && inTransitionIn && isSceneVisible) {
    if (transitionIn === 'zoom-aperture') {
      const eased = easeInOutCubic(tIn)
      const radiusPct = eased * 86
      outerClipPath = `circle(${radiusPct.toFixed(2)}% at 50% 50%)`
      arrivalScaleBoost = (1 - eased) * 0.12
    } else if (transitionIn === 'lateral-wipe') {
      const spine = prevScene?.wipeSpineBand ?? [0.38, 0.62]
      const { seamPct, eased } = computeLateralWipe(tIn, spine)
      const leftInset = clamp(seamPct, 0, 100)
      stageClipPath = `inset(0 0 0 ${leftInset.toFixed(3)}%)`
      arrivalPanX = (1 - eased) * 4.2
    } else if (transitionIn === 'overhead-lift') {
      const eased = easeInOutCubic(tIn)
      const topInset = clamp((1 - eased) * 100, 0, 100)
      outerClipPath = `inset(${topInset.toFixed(2)}% 0 0 0)`
      arrivalPanY = (1 - eased) * 4.5
    } else if (transitionIn === 'pan') {
      const eased = easeInOutCubic(tIn)
      const leftInset = clamp((1 - eased) * 100, 0, 100)
      outerClipPath = `inset(0 0 0 ${leftInset.toFixed(2)}%)`
      arrivalPanX = (1 - eased) * 4
    }
  }

  // --------------------------------------------------------------------------
  // Outgoing Camera Momentum
  // --------------------------------------------------------------------------
  let exitPanX = 0
  let exitPanY = 0
  let exitSceneScale = 0
  let exitMidScale = 0

  if (!reducedMotion && inTransitionOut && isSceneVisible) {
    const easedOut = easeInOutCubic(tOut)
    if (transitionOut === 'zoom-aperture') {
      exitSceneScale = easedOut * 0.28
      exitMidScale = easedOut * 0.6
      exitPanY = easedOut * 4.5
    } else if (transitionOut === 'lateral-wipe') {
      exitPanX = -easedOut * 4.2
    } else if (transitionOut === 'overhead-lift') {
      exitPanY = -easedOut * 5.2
    }
  }

  // --------------------------------------------------------------------------
  // 3-Plane Depth Transforms (z-scene, titleSlot, z-mid, z-near)
  // --------------------------------------------------------------------------
  const px = reducedMotion ? 0 : pointer.x
  const py = reducedMotion ? 0 : pointer.y

  // z-scene (deep background plane — calm pan within 1.06..1.12 scale overscan)
  const basePanX = timing.panOffset?.x ?? 0
  const basePanY = timing.panOffset?.y ?? 0
  const sceneTx = reducedMotion
    ? basePanX
    : clamp(basePanX + arrivalPanX + exitPanX + px * -0.55, -5.5, 5.5)
  const sceneTy = reducedMotion
    ? basePanY
    : clamp(basePanY - beatCentered * 1.9 + arrivalPanY + exitPanY + py * -0.35, -5.5, 5.5)
  const sceneScale = reducedMotion
    ? 1.04
    : 1.05 + beatP * 0.045 + arrivalScaleBoost + exitSceneScale

  const sceneBlur =
    !reducedMotion && isSceneVisible && (timing.readingBlurPx ?? 0) >= 0.15
      ? timing.readingBlurPx!
      : 0

  // titleSlot (Cover S1 monumental Z-sandwiched title between z-scene and z-mid/z-near)
  const titleDriftY = reducedMotion ? 0 : -beatP * 6.5 - (inTransitionOut ? easeInOutCubic(tOut) * 14 : 0)
  const titleScale = reducedMotion ? 1 : 1 + beatP * 0.055 + (inTransitionOut ? easeInOutCubic(tOut) * 0.16 : 0)
  const titleOpacity = reducedMotion
    ? isSceneVisible
      ? 1
      : 0
    : inTransitionOut
      ? clamp01(1 - tOut / 0.36)
      : 1

  // z-mid (grounded midground subject — ~2x faster than z-scene, asymmetric edge-clamp)
  const midAnchor = layers.midAnchor ?? 'bottom'
  const rawMidTx = reducedMotion
    ? 0
    : (arrivalPanX + exitPanX) * 1.25 + px * 0.95 * midDepth
  const rawMidTy = reducedMotion
    ? 0
    : (beatP * 3.8 - 1.1) * midDepth + (arrivalPanY + exitPanY) * 1.25 + py * 0.55 * midDepth
  const midClamped = clampAnchoredOffset(rawMidTx, rawMidTy, midAnchor, 2.3)
  const midScale = reducedMotion
    ? 1.02
    : 1.02 + beatP * 0.065 * midDepth + arrivalScaleBoost * 1.2 + exitMidScale

  // z-near (near-lens foreground frame — ~2.8x faster than z-scene, opposing pointer)
  const nearAnchor = layers.nearAnchor ?? 'right'
  const elevateNearToOverlay =
    !reducedMotion &&
    inTransitionOut &&
    Boolean(layers.near) &&
    (transitionOut === 'zoom-aperture' || transitionOut === 'overhead-lift')

  let rawNearTx = 0
  let rawNearTy = 0
  if (!reducedMotion) {
    if (nearAnchor === 'right' || nearAnchor === 'bottom-right' || nearAnchor === 'top-right') {
      rawNearTx = beatP * 4.6 * nearDepth
    } else if (nearAnchor === 'left' || nearAnchor === 'bottom-left' || nearAnchor === 'top-left') {
      rawNearTx = -beatP * 4.6 * nearDepth
    } else if (nearAnchor === 'top') {
      rawNearTy = -beatP * 3.4 * nearDepth
    } else if (nearAnchor === 'bottom') {
      rawNearTy = beatP * 4.4 * nearDepth
    }
    rawNearTx += (arrivalPanX + exitPanX) * 1.5 + px * 1.65 * nearDepth
    rawNearTy += (arrivalPanY + exitPanY) * 1.5 + py * 0.95 * nearDepth
  }
  const nearClamped = clampAnchoredOffset(rawNearTx, rawNearTy, nearAnchor, 2.2)
  const nearScale = reducedMotion
    ? 1.02
    : 1.02 + beatP * 0.085 * nearDepth + arrivalScaleBoost * 1.4

  // --------------------------------------------------------------------------
  // Transition Overlay Sibling (renders strictly ABOVE outgoing + incoming scenes)
  // --------------------------------------------------------------------------
  const hasTransitionOverlay =
    !reducedMotion &&
    inTransitionOut &&
    (transitionOut === 'lateral-wipe' ||
      transitionOut === 'parting-shutters' ||
      elevateNearToOverlay)

  // Compute overlay props for whichever transitionOut is active
  const spineBand = layers.wipeSpineBand ?? timing.wipeSpineBand ?? [0.38, 0.62]
  const wipeMetrics =
    transitionOut === 'lateral-wipe' && inTransitionOut
      ? computeLateralWipe(tOut, spineBand)
      : null

  // Overhead-lift elevated z-near transform
  const overheadLiftY =
    transitionOut === 'overhead-lift' && inTransitionOut
      ? -118 * easeInOutCubic(tOut)
      : 0

  // Zoom-aperture elevated z-near transform + selective optical defocus
  const apertureZoomEased =
    transitionOut === 'zoom-aperture' && inTransitionOut ? easeInOutCubic(tOut) : 0
  const apertureScale = 1.1 + apertureZoomEased * 1.75
  const apertureBlurPx = apertureZoomEased * 11
  const apertureOpacity =
    tOut > 0.72 ? clamp01(1 - (tOut - 0.72) / 0.24) : 1

  // Parting-shutters symmetrical left/right travel
  // Split doors occupy [0..50%] and [50..100%] of the 16:9 canvas:
  // ±54% = 100% offscreen; 0% = 100% sealed across the center seam.
  let shutterLeftTx = -54
  let shutterRightTx = 54
  if (transitionOut === 'parting-shutters' && inTransitionOut) {
    if (tOut < 0.44) {
      const closeEased = easeInOutCubic(tOut / 0.44)
      shutterLeftTx = -54 * (1 - closeEased)
      shutterRightTx = 54 * (1 - closeEased)
    } else if (tOut <= 0.56) {
      shutterLeftTx = 0
      shutterRightTx = 0
    } else {
      const openEased = easeInOutCubic((tOut - 0.56) / 0.44)
      shutterLeftTx = -54 * openEased
      shutterRightTx = 54 * openEased
    }
  }

  // --------------------------------------------------------------------------
  // Foreground Copy & Interactive UI Visibility + `inert` Synchronization
  // --------------------------------------------------------------------------
  let contentOpacity = 1
  if (!isSceneVisible) {
    contentOpacity = 0
  } else if (reducedMotion) {
    contentOpacity = 1
  } else {
    if (inTransitionIn) {
      const fadeStart = transitionIn === 'parting-shutters' ? 0.68 : 0.62
      contentOpacity = clamp01((tIn - fadeStart) / (0.96 - fadeStart))
    } else if (inTransitionOut) {
      contentOpacity = clamp01(1 - tOut / 0.28)
    }
  }

  const isInteractive = isSceneVisible && contentOpacity >= 0.5

  useEffect(() => {
    const el = contentRef.current
    if (!el) return
    // Keep offscreen / transitioning scenes completely non-focusable
    el.inert = !isInteractive
  }, [isInteractive])

  const sceneZIndex = 10 + index * 10
  const overlayZIndex = 10 + (index + 1) * 10 + 5

  const sceneStyle: CSSProperties = {
    zIndex: sceneZIndex,
    visibility: isSceneVisible ? 'visible' : 'hidden',
    backgroundColor: 'transparent',
  }

  const outerClipStyle: CSSProperties = {
    clipPath: outerClipPath,
  }

  const stageStyle: CSSProperties = {
    clipPath: stageClipPath,
    backgroundColor: timing.surfaceTone ?? '#141416',
  }

  const contentStyle: CSSProperties = {
    opacity: contentOpacity,
    visibility: isSceneVisible && contentOpacity > 0.01 ? 'visible' : 'hidden',
    ...(veilColor ? ({ '--px-veil-color': veilColor } as CSSProperties) : {}),
  }

  const veilClass =
    copySafeVeil && copySafeVeil !== 'none' ? `px-content--veil-${copySafeVeil}` : ''

  return (
    <>
      <section
        id={`scene-${timing.id}`}
        data-scene-id={timing.id}
        data-theme={timing.theme}
        aria-label={timing.label ?? timing.id}
        aria-hidden={!isSceneVisible ? 'true' : undefined}
        className={[
          'px-scene',
          isInteractive ? 'px-scene--interactive' : '',
          !isSceneVisible ? 'px-scene--culled' : '',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={sceneStyle}
      >
        {/* Shared 16:9 overscan coordinate stack */}
        <div className="px-stack-clip" style={outerClipStyle}>
          <div className="px-stage-169" style={stageStyle}>
            {/* z-scene (z1) */}
            <div
              className="px-layer px-layer--scene"
              aria-hidden="true"
              style={{
                transform: `translate3d(${sceneTx.toFixed(3)}%, ${sceneTy.toFixed(3)}%, 0) scale(${sceneScale.toFixed(4)})`,
                filter: sceneBlur >= 0.15 ? `blur(${sceneBlur.toFixed(2)}px)` : 'none',
                willChange: isSceneVisible ? 'transform' : 'auto',
              }}
            >
              <img
                className="px-layer__img"
                src={layers.scene}
                alt={layers.sceneAlt ?? ''}
                loading="eager"
                draggable={false}
              />
            </div>

            {/* z-title (z2): Monumental cover title SANDWICHED between z-scene and z-mid/z-near */}
            {titleSlot ? (
              <div
                className="px-layer px-layer--title"
                style={{
                  transform: `translate3d(${(px * -0.95).toFixed(3)}%, ${(titleDriftY + py * -0.6).toFixed(3)}%, 0) scale(${titleScale.toFixed(4)})`,
                  opacity: titleOpacity,
                  visibility: isSceneVisible && titleOpacity > 0.01 ? 'visible' : 'hidden',
                  willChange: isSceneVisible ? 'transform, opacity' : 'auto',
                }}
              >
                {titleSlot}
              </div>
            ) : null}

            {/* z-mid (z3) */}
            {layers.mid ? (
              <div
                className="px-layer px-layer--mid"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${midClamped.tx.toFixed(3)}%, ${midClamped.ty.toFixed(3)}%, 0) scale(${midScale.toFixed(4)})`,
                  willChange: isSceneVisible ? 'transform' : 'auto',
                }}
              >
                <img
                  className="px-layer__img"
                  src={layers.mid}
                  alt=""
                  loading="eager"
                  draggable={false}
                />
              </div>
            ) : null}

            {/* z-near (z4) — hides inside scene while elevated to transition overlay above next scene */}
            {layers.near && !elevateNearToOverlay ? (
              <div
                className="px-layer px-layer--near"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${nearClamped.tx.toFixed(3)}%, ${nearClamped.ty.toFixed(3)}%, 0) scale(${nearScale.toFixed(4)})`,
                  filter: 'none',
                  willChange: isSceneVisible ? 'transform' : 'auto',
                }}
              >
                <img
                  className="px-layer__img"
                  src={layers.near}
                  alt=""
                  loading="eager"
                  draggable={false}
                />
              </div>
            ) : null}
          </div>
        </div>

        {/* Foreground editorial copy & real UI showcase overlay */}
        {children ? (
          <div
            ref={contentRef}
            className={[
              'px-content',
              isInteractive ? 'px-content--interactive' : '',
              veilClass,
              contentClassName ?? '',
            ]
              .filter(Boolean)
              .join(' ')}
            style={contentStyle}
          >
            {children}
          </div>
        ) : null}
      </section>

      {/* Sibling Transition Overlay: sits cleanly ABOVE both outgoing & incoming scenes */}
      {hasTransitionOverlay ? (
        <div
          className="px-transition-overlay"
          style={{ zIndex: overlayZIndex }}
          aria-hidden="true"
        >
          <div className="px-stage-169">
            {/* Lateral Wipe Solid Spine (S2 -> S3) */}
            {transitionOut === 'lateral-wipe' && wipeMetrics ? (
              <div
                className="px-layer px-layer--near"
                style={{
                  transform: `translate3d(${wipeMetrics.wipeTxPct.toFixed(3)}%, 0, 0)`,
                  willChange: 'transform',
                }}
              >
                {layers.wipe && !wipeFailed ? (
                  <img
                    className="px-layer__img"
                    src={layers.wipe}
                    alt=""
                    loading="eager"
                    draggable={false}
                    onError={() => setWipeFailed(true)}
                  />
                ) : (
                  <div
                    className="px-wipe-fallback"
                    style={{
                      background: timing.surfaceTone ?? '#160f24',
                      left: `${(spineBand[0] * 100).toFixed(2)}%`,
                      width: `${((spineBand[1] - spineBand[0]) * 100).toFixed(2)}%`,
                    }}
                  />
                )}
              </div>
            ) : null}

            {/* Overhead Lift Baffle (S3 -> S4) */}
            {transitionOut === 'overhead-lift' && elevateNearToOverlay && layers.near ? (
              <div
                className="px-layer px-layer--near"
                style={{
                  transform: `translate3d(${nearClamped.tx.toFixed(3)}%, ${(nearClamped.ty + overheadLiftY).toFixed(3)}%, 0) scale(${nearScale.toFixed(4)})`,
                  willChange: 'transform',
                }}
              >
                <img
                  className="px-layer__img"
                  src={layers.near}
                  alt=""
                  loading="eager"
                  draggable={false}
                />
              </div>
            ) : null}

            {/* Zoom-Through Aperture Portal with Selective Optical Defocus (S1 -> S2, S4 -> S5) */}
            {transitionOut === 'zoom-aperture' && elevateNearToOverlay && layers.near ? (
              <div
                className="px-layer px-layer--near"
                style={{
                  transform: `translate3d(${nearClamped.tx.toFixed(3)}%, ${nearClamped.ty.toFixed(3)}%, 0) scale(${apertureScale.toFixed(4)})`,
                  filter: apertureBlurPx >= 0.15 ? `blur(${apertureBlurPx.toFixed(2)}px)` : 'none',
                  opacity: apertureOpacity,
                  willChange: 'transform, opacity',
                }}
              >
                <img
                  className="px-layer__img"
                  src={layers.near}
                  alt=""
                  loading="eager"
                  draggable={false}
                />
              </div>
            ) : null}

            {/* Symmetrical Parting Shutters (S5 -> S6) */}
            {transitionOut === 'parting-shutters' ? (
              <>
                <div
                  className="px-shutter-panel"
                  style={{
                    transform: `translate3d(${shutterLeftTx.toFixed(3)}%, 0, 0)`,
                    willChange: 'transform',
                  }}
                >
                  {layers.shutterLeft && !shutterLeftFailed ? (
                    <img
                      className="px-layer__img"
                      src={layers.shutterLeft}
                      alt=""
                      loading="eager"
                      draggable={false}
                      onError={() => setShutterLeftFailed(true)}
                    />
                  ) : (
                    <div
                      className="px-shutter-fallback px-shutter-fallback--left"
                      style={{ background: timing.surfaceTone ?? '#141517' }}
                    />
                  )}
                </div>

                <div
                  className="px-shutter-panel"
                  style={{
                    transform: `translate3d(${shutterRightTx.toFixed(3)}%, 0, 0)`,
                    willChange: 'transform',
                  }}
                >
                  {layers.shutterRight && !shutterRightFailed ? (
                    <img
                      className="px-layer__img"
                      src={layers.shutterRight}
                      alt=""
                      loading="eager"
                      draggable={false}
                      onError={() => setShutterRightFailed(true)}
                    />
                  ) : (
                    <div
                      className="px-shutter-fallback px-shutter-fallback--right"
                      style={{ background: timing.surfaceTone ?? '#141517' }}
                    />
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  )
}
