export type ParallaxSceneId = 'cover' | 'watermark' | 'voice' | 'xhs' | 'archive' | 'finale'

export type ParallaxTransitionType =
  | 'zoom-aperture'
  | 'lateral-wipe'
  | 'overhead-lift'
  | 'parting-shutters'
  | 'none'

export type ParallaxLayerAnchor =
  | 'aperture'
  | 'bottom'
  | 'bottom-left'
  | 'bottom-right'
  | 'left'
  | 'right'
  | 'top'
  | 'flanks'

export type ParallaxSceneLayers = {
  /** Full-bleed opaque 16:9 base architectural plate (`z-scene`). */
  scene: string
  /** Grounded midground transparent RGBA layer (`z-mid`), bled off outer edge(s). */
  mid?: string
  /** Near-lens foreground transparent RGBA layer (`z-near`), bled off outer edge(s). */
  near?: string
  /** Solid full-height vertical opaque spine for `lateral-wipe` transitions. */
  wipe?: string
  /** Left half of symmetrical doors for `parting-shutters` transitions. */
  shutterLeft?: string
  /** Right half of symmetrical doors for `parting-shutters` transitions. */
  shutterRight?: string
  /** Accessible alt description for the scene backdrop. */
  sceneAlt?: string
  /** Anchor edge(s) for asymmetric edge-clamping of `z-mid`. */
  midAnchor?: ParallaxLayerAnchor
  /** Anchor edge(s) for asymmetric edge-clamping of `z-near`. */
  nearAnchor?: ParallaxLayerAnchor
}

export type ParallaxSceneManifest = {
  id: ParallaxSceneId
  label: string
  theme: 'dark' | 'light'
  /** Reading beat scroll progress window `[start, end]` in `0..1`. */
  range: readonly [number, number]
  /** Transition window into the next scene `[start, end]` in `0..1`. */
  transitionRange?: readonly [number, number]
  transitionOut: ParallaxTransitionType
  layers: ParallaxSceneLayers
  accentColor: string
  inkColor: string
  mutedInkColor: string
  surfaceTone: string
  safeZone: {
    copy: 'upper-left' | 'left' | 'right' | 'center'
    media: 'none' | 'left' | 'right'
  }
  midAnchor: ParallaxLayerAnchor
  nearAnchor: ParallaxLayerAnchor
  /** Solid opaque X band `[xStart, xEnd]` in `0..1` for `lateral-wipe` clip masking. */
  wipeSpineBand?: readonly [number, number]
}

export const PARALLAX_SCENES: readonly ParallaxSceneManifest[] = [
  {
    id: 'cover',
    label: '序幕',
    theme: 'dark',
    range: [0.0, 0.14],
    transitionRange: [0.14, 0.2],
    transitionOut: 'zoom-aperture',
    layers: {
      scene: './assets/parallax/s1-scene.webp',
      mid: './assets/parallax/s1-mid.webp',
      near: './assets/parallax/s1-near.webp',
      sceneAlt: '深色玄武岩极简建筑展厅与右侧斜射暖光',
      midAnchor: 'bottom-right',
      nearAnchor: 'aperture',
    },
    accentColor: '#e2c799',
    inkColor: '#f3efe7',
    mutedInkColor: '#cbc5ba',
    surfaceTone: '#151517',
    safeZone: { copy: 'upper-left', media: 'none' },
    midAnchor: 'bottom-right',
    nearAnchor: 'aperture',
  },
  {
    id: 'watermark',
    label: '简鹿水印助手',
    theme: 'dark',
    range: [0.2, 0.34],
    transitionRange: [0.34, 0.4],
    transitionOut: 'lateral-wipe',
    layers: {
      scene: './assets/parallax/s2-scene.webp',
      mid: './assets/parallax/s2-mid.webp',
      near: './assets/parallax/s2-near.webp',
      wipe: './assets/parallax/s2-wipe.webp',
      sceneAlt: '深紫黑光学设计工作室空间与柔和紫罗兰建筑暗光',
      midAnchor: 'bottom',
      nearAnchor: 'right',
    },
    accentColor: '#dcd0f5',
    inkColor: '#f3f0f7',
    mutedInkColor: '#c9c1d9',
    surfaceTone: '#160f24',
    safeZone: { copy: 'left', media: 'right' },
    midAnchor: 'bottom',
    nearAnchor: 'right',
    wipeSpineBand: [0.3, 0.7],
  },
  {
    id: 'voice',
    label: '简鹿人声分离',
    theme: 'dark',
    range: [0.4, 0.54],
    transitionRange: [0.54, 0.6],
    transitionOut: 'overhead-lift',
    layers: {
      scene: './assets/parallax/s3-scene.webp',
      mid: './assets/parallax/s3-mid.webp',
      near: './assets/parallax/s3-near.webp',
      sceneAlt: '深钴蓝极简声学工作室与左侧建筑暗部光带',
      midAnchor: 'bottom',
      nearAnchor: 'top',
    },
    accentColor: '#bddcf3',
    inkColor: '#eef4fa',
    mutedInkColor: '#bdd0e3',
    surfaceTone: '#0c1526',
    safeZone: { copy: 'right', media: 'left' },
    midAnchor: 'bottom',
    nearAnchor: 'top',
  },
  {
    id: 'xhs',
    label: '小红书 AI 创作助手',
    theme: 'dark',
    range: [0.6, 0.72],
    transitionRange: [0.72, 0.78],
    transitionOut: 'zoom-aperture',
    layers: {
      scene: './assets/parallax/s4-scene.webp',
      mid: './assets/parallax/s4-mid.webp',
      near: './assets/parallax/s4-near.webp',
      sceneAlt: '深酒红极简编辑摄影工作室与右侧暖红建筑微光',
      midAnchor: 'bottom',
      nearAnchor: 'aperture',
    },
    accentColor: '#f2cfd4',
    inkColor: '#f8f1f2',
    mutedInkColor: '#dcc5c9',
    surfaceTone: '#1a0c0f',
    safeZone: { copy: 'left', media: 'right' },
    midAnchor: 'bottom',
    nearAnchor: 'aperture',
  },
  {
    id: 'archive',
    label: '全部作品与 AI 实践',
    theme: 'dark',
    range: [0.78, 0.86],
    transitionRange: [0.86, 0.91],
    transitionOut: 'parting-shutters',
    layers: {
      scene: './assets/parallax/s5-scene.webp',
      mid: './assets/parallax/s5-mid.webp',
      shutterLeft: './assets/parallax/s5-shutter-left.webp',
      shutterRight: './assets/parallax/s5-shutter-right.webp',
      sceneAlt: '深石墨黑现代美术馆档案库展墙',
      midAnchor: 'bottom',
      nearAnchor: 'flanks',
    },
    accentColor: '#d9d3c7',
    inkColor: '#f2efe9',
    mutedInkColor: '#c3beb4',
    surfaceTone: '#141517',
    safeZone: { copy: 'center', media: 'none' },
    midAnchor: 'bottom',
    nearAnchor: 'flanks',
  },
  {
    id: 'finale',
    label: '六年履历与联系',
    theme: 'light',
    range: [0.91, 1.0],
    transitionOut: 'none',
    layers: {
      scene: './assets/parallax/s6-scene.webp',
      mid: './assets/parallax/s6-mid.webp',
      near: './assets/parallax/s6-near.webp',
      sceneAlt: '晨光下的浅色洞石极简建筑长廊',
      midAnchor: 'bottom',
      nearAnchor: 'right',
    },
    accentColor: '#3e3a33',
    inkColor: '#181816',
    mutedInkColor: '#4c4943',
    surfaceTone: '#ece7dd',
    safeZone: { copy: 'left', media: 'right' },
    midAnchor: 'bottom',
    nearAnchor: 'right',
  },
] as const

export const PARALLAX_SCENE_BY_ID: Record<ParallaxSceneId, ParallaxSceneManifest> = {
  cover: PARALLAX_SCENES[0],
  watermark: PARALLAX_SCENES[1],
  voice: PARALLAX_SCENES[2],
  xhs: PARALLAX_SCENES[3],
  archive: PARALLAX_SCENES[4],
  finale: PARALLAX_SCENES[5],
}

export const PARALLAX_QA_CHAPTER_STOPS = [0.0, 0.06, 0.26, 0.46, 0.66, 0.82, 0.96] as const
export const PARALLAX_QA_TRANSITIONS = [
  [0.14, 0.2],
  [0.34, 0.4],
  [0.54, 0.6],
  [0.72, 0.78],
  [0.86, 0.91],
] as const
