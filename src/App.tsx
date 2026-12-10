import { useCallback, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { ArrowUpRight, Github, Mail } from 'lucide-react'
import {
  CornerChrome,
  ParallaxScene,
  ParallaxStage,
  PortfolioDialog,
  ResumeDialogContent,
  WorksIndexDialogContent,
  timingsFromManifest,
  useParallaxStage,
} from './components/parallax'
import { PARALLAX_SCENES, type ParallaxSceneId } from './parallaxManifest'
import { ProjectDetailPage } from './ProjectDetailPage'

type FlagshipFact = {
  title: string
  body: string
  asset: {
    src: string
    label: string
  }
}

type FlagshipWork = {
  sceneId: Extract<ParallaxSceneId, 'watermark' | 'voice' | 'xhs'>
  detailSlug: string
  title: string
  summary: string
  meta: string
  showcase: {
    src: string
    label: string
  }
  facts: readonly FlagshipFact[]
  veil: 'left' | 'right'
  veilColor: string
}

const FLAGSHIP_WORKS: readonly FlagshipWork[] = [
  {
    sceneId: 'watermark',
    detailSlug: 'watermark',
    title: '简鹿水印助手',
    summary:
      '把图片与视频的加水印、去水印、画布编辑与批量导出收束进一套清晰的桌面工作流，兼顾多选区、时间范围与异常反馈。',
    meta: 'Windows 桌面端 · 产品体验与视觉规范',
    showcase: {
      src: './assets/watermark-showcase.png',
      label: '简鹿水印助手主工作台',
    },
    facts: [
      {
        title: '四类任务入口',
        body: '图片与视频的添加、去除共用一致的任务模型与文件流。',
        asset: { src: './assets/watermark-fact-tasks.webp', label: '四类任务入口界面' },
      },
      {
        title: '复杂编辑控制',
        body: '文字、图片、多选区、时间轴与九宫格定位稳定在同一视野。',
        asset: { src: './assets/watermark-fact-editor.webp', label: '图片加水印编辑工作台' },
      },
      {
        title: '批量与异常状态',
        body: '文件列表、应用到全部、输出目录与分类错误反馈形成闭环。',
        asset: { src: './assets/watermark-fact-feedback.webp', label: '导入异常分类反馈' },
      },
    ],
    veil: 'left',
    veilColor: 'rgba(18, 12, 30, 0.44)',
  },
  {
    sceneId: 'voice',
    detailSlug: 'voice-separation',
    title: '简鹿人声分离',
    summary:
      '围绕人声、伴奏与多种乐器声部分离，设计从拖拽导入、批量队列、参数配置到结果反馈的完整桌面处理体验。',
    meta: 'Windows 桌面端 · 信息架构与批处理流程',
    showcase: {
      src: './assets/voice-showcase.png',
      label: '简鹿人声分离主界面',
    },
    facts: [
      {
        title: '多工具信息架构',
        body: '以高频能力地图组织人声、伴奏与多声部乐器分离入口。',
        asset: { src: './assets/voice-fact-architecture.webp', label: '多工具欢迎页' },
      },
      {
        title: '连续批处理队列',
        body: '文件状态、进度、采样率、声道与行级操作集中在同一工作台。',
        asset: { src: './assets/voice-fact-batch.webp', label: '批量任务工作台' },
      },
      {
        title: '完整反馈闭环',
        body: '覆盖空状态引导、元数据编辑弹窗、处理进度与完成提示。',
        asset: { src: './assets/voice-fact-feedback.webp', label: '批处理完成反馈' },
      },
    ],
    veil: 'right',
    veilColor: 'rgba(10, 18, 34, 0.44)',
  },
  {
    sceneId: 'xhs',
    detailSlug: 'xhs-ai',
    title: '小红书 AI 创作助手',
    summary:
      '把账号定位、选题规划、文案生成、违规检测与信息流封面预览串成连续的创作链路，并完整承载历史记录与会员积分状态。',
    meta: 'Web 应用 · AI 工作流与产品化闭环',
    showcase: {
      src: './assets/xhs-showcase.png',
      label: '小红书 AI 创作助手总览',
    },
    facts: [
      {
        title: '五步连续创作链路',
        body: '从账号策略直接传递到选题、文案与发布前校验，减少上下文断裂。',
        asset: { src: './assets/xhs-fact-flow.webp', label: '五步创作流程首页' },
      },
      {
        title: '多维输入与预览',
        body: '承载账号画像、十天选题计划、风险文本检测与手机端封面模拟。',
        asset: { src: './assets/xhs-fact-input.webp', label: 'IP 账号定位工作台' },
      },
      {
        title: '商业化权限闭环',
        body: '将历史记录、会员套餐、积分消耗与权益对照自然融入主流程。',
        asset: { src: './assets/xhs-fact-product.webp', label: '会员与权限页面' },
      },
    ],
    veil: 'left',
    veilColor: 'rgba(22, 10, 13, 0.44)',
  },
] as const

const ARCHIVE_PRODUCTS = [
  {
    slug: 'screen-recorder',
    title: '电脑录屏',
    platform: 'Windows / macOS',
    summary: '录制、录音、定时任务与设备配置工作台',
    preview: './assets/more-recorder.webp',
  },
  {
    slug: 'video-master',
    title: '视频大师',
    platform: 'Windows 桌面端',
    summary: '剪切、合并、配乐、片头与画面参数调节',
    preview: './assets/more-video.webp',
  },
  {
    slug: 'wuji',
    title: '吾记',
    platform: '桌面端 / 移动端',
    summary: '个人日记、日历回看、搜索与多端写作体验',
    preview: './assets/more-journal.webp',
  },
  {
    slug: 'pea-notes',
    title: '豌豆便签',
    platform: 'PC / 移动 / 组件',
    summary: '单多列便签、文件夹、悬浮窗与桌面小组件',
    preview: './assets/more-notes.webp',
  },
  {
    slug: 'multiboxing',
    title: '简鹿多开',
    platform: '产品官网设计',
    summary: '面向多账号办公场景的完整产品营销官网',
    preview: './assets/more-multi.webp',
  },
  {
    slug: 'audio-editor',
    title: '音频剪辑',
    platform: '产品官网设计',
    summary: '面向大众音频处理需求的功能叙事与转化长页',
    preview: './assets/more-audio.webp',
  },
] as const

const AI_BUILDS = [
  {
    title: 'World Cup Prediction',
    tag: '本地量化策略工作台',
    summary: '包含概率与 EV 分析、外部赛前情报、AI 推荐、风险校验、回测与 Electron 产物的本地工作台。',
    href: 'https://github.com/Chitose11/World-Cup-prediction',
  },
  {
    title: 'FPS Sensitivity Flight Deck',
    tag: '个人 AI 编程实践',
    summary: '由邱宇借助 AI 完成的个人软件实践，可通过 GitHub 仓库查看公开内容。',
    href: 'https://github.com/Chitose11/fps-sensitivity-flight-deck',
  },
] as const

const CAREER_CHRONICLE = [
  {
    period: '2023.05 - 至今',
    company: '惠州市登临科技有限公司',
    role: 'UI 设计师',
    detail: '主导 C 端工具类产品全链路设计，建设 PC、移动端与跨平台组件库及视觉规范。',
  },
  {
    period: '2022.01 - 2023.05',
    company: '惠州市虎三网络科技有限公司',
    role: 'UI 设计师',
    detail: '负责多款 App 界面与交互设计，涵盖“大宝小贝”儿童玩具产品 C 端与 B 端多端体验。',
  },
  {
    period: '2020.12 - 2021.12',
    company: '惠州英凡科技有限公司',
    role: 'UI 设计师',
    detail: '负责用户研究、产品定位、信息架构、用户流程与界面视觉交付，配合研发完成迭代。',
  },
] as const

function FlagshipWorkContent({ work, flipped }: { work: FlagshipWork; flipped?: boolean }) {
  const [selectedFact, setSelectedFact] = useState<number | null>(null)

  const activeMedia =
    selectedFact === null ? work.showcase : work.facts[selectedFact].asset

  return (
    <div
      className={`work-scene ${flipped ? 'work-scene--flipped' : ''}`}
      style={{ '--scene-accent': work.sceneId === 'watermark' ? '#dcd0f5' : work.sceneId === 'voice' ? '#bddcf3' : '#f2cfd4' } as CSSProperties}
    >
      <div className="work-scene__copy">
        <h2 className="work-scene__title">{work.title}</h2>
        <p className="work-scene__meta">{work.meta}</p>
        <p className="work-scene__summary">{work.summary}</p>

        <div
          className="work-facts"
          role="tablist"
          aria-label={`${work.title}设计决策与真实界面证据`}
        >
          {work.facts.map((fact, idx) => {
            const isActive = selectedFact === idx
            return (
              <button
                key={fact.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`work-fact ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => setSelectedFact(idx)}
                onFocus={() => setSelectedFact(idx)}
                onClick={() => setSelectedFact(idx)}
                onKeyDown={event => {
                  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return
                  event.preventDefault()
                  const dir = event.key === 'ArrowDown' ? 1 : -1
                  const next = (idx + dir + work.facts.length) % work.facts.length
                  setSelectedFact(next)
                  const buttons = event.currentTarget
                    .closest('[role="tablist"]')
                    ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
                  buttons?.[next]?.focus()
                }}
              >
                <span className="work-fact__title">{fact.title}</span>
                <span className="work-fact__body">{fact.body}</span>
              </button>
            )
          })}
        </div>

        <div className="work-scene__actions">
          <a className="work-scene__cta" href={`#/project/${work.detailSlug}`}>
            查看完整项目档案
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          {selectedFact !== null ? (
            <button
              type="button"
              className="work-scene__reset"
              onClick={() => setSelectedFact(null)}
            >
              返回主界面总览
            </button>
          ) : null}
        </div>
      </div>

      <figure className="work-scene__stage" aria-live="polite">
        <div className="work-scene__frame">
          <img
            key={activeMedia.src}
            className="work-scene__img"
            src={activeMedia.src}
            alt={`${work.title} - ${activeMedia.label}`}
            loading="eager"
          />
        </div>
        <figcaption className="work-scene__caption">{activeMedia.label}</figcaption>
      </figure>
    </div>
  )
}

function ArchiveSceneContent() {
  const [previewIdx, setPreviewIdx] = useState(0)
  const previewItem = ARCHIVE_PRODUCTS[previewIdx]

  return (
    <div className="archive-scene">
      <div className="archive-scene__header">
        <h2>更多产品与 AI 软件实践</h2>
        <p>
          六款真实交付产品均可进入独立档案查看界面与设计规范；同时借助 AI 把个人工具构想推进为可运行软件。
        </p>
      </div>

      <div className="archive-scene__columns">
        <div className="archive-list" aria-label="更多真实产品案例">
          {ARCHIVE_PRODUCTS.map((item, idx) => (
            <a
              key={item.slug}
              href={`#/project/${item.slug}`}
              className={`archive-row ${previewIdx === idx ? 'is-focused' : ''}`}
              onMouseEnter={() => setPreviewIdx(idx)}
              onFocus={() => setPreviewIdx(idx)}
            >
              <span className="archive-row__title">{item.title}</span>
              <span className="archive-row__desc">{item.summary}</span>
              <span className="archive-row__meta">
                <span>{item.platform}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>

        <div className="archive-aside">
          <figure className="archive-preview" aria-hidden="true">
            <img src={previewItem.preview} alt="" loading="eager" />
            <figcaption>{previewItem.title}</figcaption>
          </figure>

          <div className="archive-ai" aria-label="AI 辅助落地项目">
            <h3 className="archive-subhead">AI 辅助开发产物</h3>
            {AI_BUILDS.map(repo => (
              <a
                key={repo.title}
                className="archive-ai__row"
                href={repo.href}
                target="_blank"
                rel="noreferrer"
              >
                <div className="archive-ai__top">
                  <span className="archive-ai__name">{repo.title}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </div>
                <p className="archive-ai__summary">{repo.summary}</p>
              </a>
            ))}
          </div>

          <div className="archive-tools" aria-label="专业工具与方法">
            <p className="archive-tools__line">
              设计方法：用户建模、信息架构、交互原型、跨平台组件库与研发协作
            </p>
            <p className="archive-tools__stack">
              Figma / After Effects / C4D / 即梦 / Lovart / Nano Banana
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function FinaleSceneContent({
  onOpenResume,
  onOpenWorks,
}: {
  onOpenResume: () => void
  onOpenWorks: () => void
}) {
  return (
    <div className="finale-scene">
      <div className="finale-scene__chronicle">
        <h2>六年，把复杂产品做得更清楚。</h2>
        <p className="finale-scene__lead">
          专注桌面效率工具、音视频处理与 AI 内容产品设计，现居惠州，持续欢迎有价值的团队交流。
        </p>

        <div className="finale-ledger" aria-label="六年工作经历">
          {CAREER_CHRONICLE.map(item => (
            <article className="finale-ledger__row" key={item.company}>
              <span className="finale-ledger__period">{item.period}</span>
              <div className="finale-ledger__main">
                <h3>{item.company}</h3>
                <p>{item.detail}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="finale-edu">
          <p>广州铁路职业技术学院 · 视觉传达设计 (2018 - 2020)</p>
          <p className="finale-edu__sub">高等学校英语应用能力 B 级、计算机四级</p>
        </div>
      </div>

      <div className="finale-scene__contact">
        <div className="finale-identity">
          <img
            className="finale-portrait"
            src="./assets/qiu-yu.webp"
            alt="邱宇职业肖像"
            loading="eager"
          />
          <div className="finale-identity__copy">
            <p className="finale-identity__name">邱宇 · Chitose</p>
            <p className="finale-identity__role">UI / UX 设计师，6 年经验</p>
            <p className="finale-identity__loc">广东惠州，当前在职看机会</p>
          </div>
        </div>

        <a className="finale-mail" href="mailto:953092385@qq.com">
          <Mail size={20} aria-hidden="true" />
          <span>953092385@qq.com</span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>

        <div className="finale-links">
          <a
            className="finale-ext-link"
            href="https://github.com/Chitose11"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} aria-hidden="true" />
            <span>GitHub / Chitose11</span>
          </a>
          <a
            className="finale-ext-link"
            href="https://www.jianlu365.com/"
            target="_blank"
            rel="noreferrer"
          >
            <span>简鹿办公官网</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <div className="finale-actions">
          <button
            type="button"
            className="finale-btn finale-btn--solid"
            onClick={onOpenResume}
          >
            展开完整简历
          </button>
          <button
            type="button"
            className="finale-btn finale-btn--outline"
            onClick={onOpenWorks}
          >
            浏览全部作品
          </button>
        </div>
      </div>
    </div>
  )
}

function StageDialogs({
  resumeOpen,
  worksOpen,
  onCloseResume,
  onCloseWorks,
}: {
  resumeOpen: boolean
  worksOpen: boolean
  onCloseResume: () => void
  onCloseWorks: () => void
}) {
  const { activeTheme } = useParallaxStage()

  return (
    <>
      <PortfolioDialog
        open={resumeOpen}
        onClose={onCloseResume}
        title="邱宇 · 完整个人简历"
        description="UI / UX 设计师，6 年产品与跨平台界面设计经验，现居惠州。"
        theme={activeTheme}
      >
        <ResumeDialogContent />
      </PortfolioDialog>

      <PortfolioDialog
        open={worksOpen}
        onClose={onCloseWorks}
        title="全部作品目录"
        description="9 个真实产品设计档案与 2 个 AI 辅助开发实践项目。"
        theme={activeTheme}
      >
        <WorksIndexDialogContent onSelectProject={onCloseWorks} />
      </PortfolioDialog>
    </>
  )
}

function HomePage() {
  const [resumeOpen, setResumeOpen] = useState(false)
  const [worksOpen, setWorksOpen] = useState(false)

  const sceneTimings = useMemo(() => timingsFromManifest(PARALLAX_SCENES), [])

  const warmDecodeUrls = useMemo(() => {
    const urls: string[] = []
    for (const scene of PARALLAX_SCENES.slice(1)) {
      if (scene.layers.scene) urls.push(scene.layers.scene)
      if (scene.layers.mid) urls.push(scene.layers.mid)
      if (scene.layers.near) urls.push(scene.layers.near)
      if (scene.layers.wipe) urls.push(scene.layers.wipe)
      if (scene.layers.shutterLeft) urls.push(scene.layers.shutterLeft)
      if (scene.layers.shutterRight) urls.push(scene.layers.shutterRight)
    }
    return urls
  }, [])

  const openResume = useCallback(() => setResumeOpen(true), [])
  const openWorks = useCallback(() => setWorksOpen(true), [])
  const closeResume = useCallback(() => setResumeOpen(false), [])
  const closeWorks = useCallback(() => setWorksOpen(false), [])

  const coverManifest = PARALLAX_SCENES[0]
  const archiveManifest = PARALLAX_SCENES[4]
  const finaleManifest = PARALLAX_SCENES[5]

  return (
    <main id="main">
      <ParallaxStage
        scenes={sceneTimings}
        scrollHeightVh={680}
        warmDecodeUrls={warmDecodeUrls}
        loaderLabel="邱宇 · 作品集准备中"
        chrome={
          <CornerChrome
            brandLabel="邱宇"
            brandSubLabel="CHITOSE"
            onOpenResume={openResume}
            onOpenWorks={openWorks}
            resumeLabel="完整简历"
            worksLabel="全部作品"
          />
        }
      >
        {/* Scene 1: Full-Bleed Cinema Opening Cover with Z-Sandwiched Monumental Title */}
        <ParallaxScene
          index={0}
          timing={sceneTimings[0]}
          layers={{
            ...coverManifest.layers,
            sceneAlt: '深色玄武岩建筑工作室空间与斜射日光',
            midAnchor: coverManifest.midAnchor,
            nearAnchor: coverManifest.nearAnchor,
          }}
          copySafeVeil="left"
          veilColor="rgba(16, 16, 19, 0.42)"
          contentClassName="cover-content"
          titleSlot={
            <h1 className="cover-title" data-qa-label="cover-title">
              <span className="cover-title__en">CHITOSE</span>
              <span className="cover-title__zh">邱宇</span>
            </h1>
          }
        >
          <div className="cover-pocket">
            <p className="cover-pocket__identity">UI / UX 设计师 · 6 年经验</p>
            <p className="cover-pocket__thesis">把产品想法，设计成清晰、可运行的软件。</p>
            <p className="cover-pocket__scope">
              惠州，聚焦桌面效率工具、音视频产品与 AI 创作工作流。
            </p>
          </div>
        </ParallaxScene>

        {/* Scenes 2, 3, 4: Three Flagship Works with Real Unwarped UI & Interactive 3-Fact Switcher */}
        {FLAGSHIP_WORKS.map((work, idx) => {
          const manifestIndex = idx + 1
          const manifest = PARALLAX_SCENES[manifestIndex]
          return (
            <ParallaxScene
              key={work.sceneId}
              index={manifestIndex}
              timing={sceneTimings[manifestIndex]}
              layers={{
                ...manifest.layers,
                sceneAlt: `${work.title}空间展示背景`,
                midAnchor: manifest.midAnchor,
                nearAnchor: manifest.nearAnchor,
                wipeSpineBand: manifest.wipeSpineBand,
              }}
              copySafeVeil={work.veil}
              veilColor={work.veilColor}
            >
              <FlagshipWorkContent work={work} flipped={manifest.safeZone.copy === 'right'} />
            </ParallaxScene>
          )
        })}

        {/* Scene 5: Full Product Archive, Capabilities & AI Builds (Zero Cards) */}
        <ParallaxScene
          index={4}
          timing={sceneTimings[4]}
          layers={{
            ...archiveManifest.layers,
            sceneAlt: '深邃黑曜石建筑展厅空间',
            midAnchor: archiveManifest.midAnchor,
            nearAnchor: archiveManifest.nearAnchor,
          }}
          copySafeVeil="center"
          veilColor="rgba(14, 15, 18, 0.68)"
        >
          <ArchiveSceneContent />
        </ParallaxScene>

        {/* Scene 6: 6-Year Resume Chronicle & Daylight Travertine Finale */}
        <ParallaxScene
          index={5}
          timing={sceneTimings[5]}
          layers={{
            ...finaleManifest.layers,
            sceneAlt: '阳光洒入的暖色调石灰华建筑长廊',
            midAnchor: finaleManifest.midAnchor,
            nearAnchor: finaleManifest.nearAnchor,
          }}
          copySafeVeil="left"
          veilColor="rgba(212, 204, 190, 0.74)"
          contentClassName="finale-content"
        >
          <FinaleSceneContent onOpenResume={openResume} onOpenWorks={openWorks} />
        </ParallaxScene>

        <StageDialogs
          resumeOpen={resumeOpen}
          worksOpen={worksOpen}
          onCloseResume={closeResume}
          onCloseWorks={closeWorks}
        />
      </ParallaxStage>
    </main>
  )
}

function subscribeToHash(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function getHashSnapshot() {
  return window.location.hash
}

function App() {
  const hash = useSyncExternalStore(subscribeToHash, getHashSnapshot, () => '')
  const projectMatch = hash.match(/^#\/project\/([^/?#]+)/)

  if (projectMatch) return <ProjectDetailPage slug={decodeURIComponent(projectMatch[1])} />
  return <HomePage />
}

export default App
