import type {
  ParallaxLayerAnchor,
  ParallaxSceneId,
  ParallaxSceneLayers,
  ParallaxSceneManifest,
  ParallaxTransitionType,
} from '../../parallaxManifest'

export type SceneId = ParallaxSceneId
export type SceneTheme = 'dark' | 'light'

export type TransitionKind = ParallaxTransitionType | 'shutter-part' | 'pan'

export type LayerAnchor =
  | ParallaxLayerAnchor
  | 'center'
  | 'top-left'
  | 'top-right'

export interface SceneLayerSources
  extends Omit<ParallaxSceneLayers, 'midAnchor' | 'nearAnchor'> {
  /** Accessible description for base scene image */
  sceneAlt?: string
  /** Edge anchor for asymmetric clamp on z-mid */
  midAnchor?: LayerAnchor
  /** Edge anchor for asymmetric clamp on z-near */
  nearAnchor?: LayerAnchor
  /** Solid opaque X band [xStart, xEnd] in 0..1 for lateral-wipe clip masking */
  wipeSpineBand?: readonly [number, number]
}

export interface ParallaxSceneTiming {
  id: SceneId
  label?: string
  /** Scroll progress where incoming transition begins (0 for cover) */
  inStart: number
  /** Scroll progress where incoming transition completes and reading beat begins */
  inEnd: number
  /** Scroll progress where outgoing transition begins (1 for finale) */
  outStart: number
  /** Scroll progress where scene is 100% occluded/offscreen and culled (1 for finale) */
  outEnd: number
  /** Controls adaptive chrome & dialog ink contrast */
  theme: SceneTheme
  transitionIn?: TransitionKind
  transitionOut?: TransitionKind
  accentColor?: string
  inkColor?: string
  mutedInkColor?: string
  surfaceTone?: string
  /** Optional subtle optical rack-focus blur (px) on z-scene during reading beat */
  readingBlurPx?: number
  /** Optional pan offset (%) within overscan headroom to open hero sightlines */
  panOffset?: { x?: number; y?: number }
  /** Solid opaque X band [xStart, xEnd] in 0..1 for lateral-wipe clip masking */
  wipeSpineBand?: readonly [number, number]
}

export interface PointerOffset {
  x: number
  y: number
}

export interface ParallaxStageContextValue {
  /** Pure reversible normalized scroll progress in [0, 1] */
  progress: number
  /** Currently dominant scene timing entry */
  activeScene: ParallaxSceneTiming
  /** Theme ('dark' | 'light') of the currently visible scene */
  activeTheme: SceneTheme
  /** Normalized fine-pointer offset in [-1, 1]; always {0,0} on coarse pointer, reducedMotion, or screenshot mode */
  pointer: PointerOffset
  /** True when prefers-reduced-motion: reduce OR ?reducedMotion=1 */
  reducedMotion: boolean
  /** True when ?screenshot=1 is active for deterministic QA captures */
  screenshotMode: boolean
  /** True once initial visible layers have loaded and stage loader is dismissed */
  bootReady: boolean
  /** Smoothly (or instantly) scroll to a normalized progress [0, 1] */
  scrollToProgress: (targetP: number, instant?: boolean) => void
  /** Smoothly (or instantly) scroll to the reading beat of a scene */
  scrollToScene: (sceneId: SceneId, instant?: boolean) => void
  /** All configured scene timings */
  scenes: ParallaxSceneTiming[]
}

/**
 * Convert `PARALLAX_SCENES` from `src/parallaxManifest.ts` directly into
 * engine `ParallaxSceneTiming[]` with incoming/outgoing transition pairs wired.
 */
export function timingsFromManifest(
  manifests: readonly ParallaxSceneManifest[],
): ParallaxSceneTiming[] {
  return manifests.map((item, idx) => {
    const prev = idx > 0 ? manifests[idx - 1] : undefined
    const inStart = prev?.transitionRange ? prev.transitionRange[0] : item.range[0]
    const inEnd = prev?.transitionRange ? prev.transitionRange[1] : item.range[0]
    const outStart = item.transitionRange ? item.transitionRange[0] : item.range[1]
    const outEnd = item.transitionRange ? item.transitionRange[1] : item.range[1]

    return {
      id: item.id,
      label: item.label,
      inStart,
      inEnd,
      outStart,
      outEnd,
      theme: item.theme,
      transitionIn: prev ? prev.transitionOut : 'none',
      transitionOut: item.transitionOut,
      accentColor: item.accentColor,
      inkColor: item.inkColor,
      mutedInkColor: item.mutedInkColor,
      surfaceTone: item.surfaceTone,
      wipeSpineBand: item.wipeSpineBand,
    }
  })
}

export const DEFAULT_SCENE_TIMINGS: ParallaxSceneTiming[] = [
  {
    id: 'cover',
    label: '序幕',
    inStart: 0.0,
    inEnd: 0.0,
    outStart: 0.14,
    outEnd: 0.2,
    theme: 'dark',
    transitionIn: 'none',
    transitionOut: 'zoom-aperture',
    accentColor: '#e2c799',
    inkColor: '#f3efe7',
    mutedInkColor: '#cbc5ba',
    surfaceTone: '#151517',
  },
  {
    id: 'watermark',
    label: '简鹿水印助手',
    inStart: 0.14,
    inEnd: 0.2,
    outStart: 0.34,
    outEnd: 0.4,
    theme: 'dark',
    transitionIn: 'zoom-aperture',
    transitionOut: 'lateral-wipe',
    accentColor: '#dcd0f5',
    inkColor: '#f3f0f7',
    mutedInkColor: '#c9c1d9',
    surfaceTone: '#160f24',
    wipeSpineBand: [0.3, 0.7],
  },
  {
    id: 'voice',
    label: '简鹿人声分离',
    inStart: 0.34,
    inEnd: 0.4,
    outStart: 0.54,
    outEnd: 0.6,
    theme: 'dark',
    transitionIn: 'lateral-wipe',
    transitionOut: 'overhead-lift',
    accentColor: '#bddcf3',
    inkColor: '#eef4fa',
    mutedInkColor: '#bdd0e3',
    surfaceTone: '#0c1526',
  },
  {
    id: 'xhs',
    label: '小红书 AI 创作助手',
    inStart: 0.54,
    inEnd: 0.6,
    outStart: 0.72,
    outEnd: 0.78,
    theme: 'dark',
    transitionIn: 'overhead-lift',
    transitionOut: 'zoom-aperture',
    accentColor: '#f2cfd4',
    inkColor: '#f8f1f2',
    mutedInkColor: '#dcc5c9',
    surfaceTone: '#1a0c0f',
  },
  {
    id: 'archive',
    label: '全部作品与 AI 实践',
    inStart: 0.72,
    inEnd: 0.78,
    outStart: 0.86,
    outEnd: 0.91,
    theme: 'dark',
    transitionIn: 'zoom-aperture',
    transitionOut: 'parting-shutters',
    accentColor: '#d9d3c7',
    inkColor: '#f2efe9',
    mutedInkColor: '#c3beb4',
    surfaceTone: '#141517',
  },
  {
    id: 'finale',
    label: '六年履历与联系',
    inStart: 0.86,
    inEnd: 0.91,
    outStart: 1.0,
    outEnd: 1.0,
    theme: 'light',
    transitionIn: 'parting-shutters',
    transitionOut: 'none',
    accentColor: '#3e3a33',
    inkColor: '#181816',
    mutedInkColor: '#4c4943',
    surfaceTone: '#ece7dd',
  },
]
