import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react'
import { ArrowUpRight, Github, Mail, X } from 'lucide-react'
import { portfolioProjects } from '../../projectData'
import type { SceneTheme } from './types'

export interface PortfolioDialogProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  theme?: SceneTheme
  ariaLabel?: string
  children: ReactNode
}

export function PortfolioDialog({
  open,
  onClose,
  title,
  description,
  theme = 'dark',
  ariaLabel,
  children,
}: PortfolioDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
      previousFocusRef.current?.focus()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleCancel = (event: Event) => {
      event.preventDefault()
      onClose()
    }

    const handleClose = () => {
      previousFocusRef.current?.focus()
    }

    dialog.addEventListener('cancel', handleCancel)
    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      dialog.removeEventListener('close', handleClose)
    }
  }, [onClose])

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={['px-dialog', theme === 'light' ? 'px-dialog--light' : ''].filter(Boolean).join(' ')}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? undefined : titleId}
      aria-describedby={description ? descId : undefined}
      onClick={handleBackdropClick}
    >
      <div className="px-dialog__header">
        <div>
          <h2 id={titleId} className="px-dialog__title">
            {title}
          </h2>
          {description ? (
            <p id={descId} className="px-dialog__desc">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className="px-dialog__close"
          onClick={onClose}
          aria-label="关闭窗口"
        >
          <X size={15} aria-hidden="true" />
          <span>关闭</span>
        </button>
      </div>

      <div className="px-dialog__body">{children}</div>
    </dialog>
  )
}

const RESUME_EXPERIENCE = [
  {
    period: '2023.05 - 至今',
    company: '惠州市登临科技有限公司',
    role: 'UI 设计师',
    detail:
      '负责 C 端工具类产品全链路设计，以及 PC、移动端与跨平台设计体系，推进多款效率与音视频软件的交互原型、高保真界面与组件库落地。',
  },
  {
    period: '2022.01 - 2023.05',
    company: '惠州市虎三网络科技有限公司',
    role: 'UI 设计师',
    detail:
      '负责多款 App 项目体验设计，代表项目为儿童玩具互联网产品“大宝小贝”的 C 端与 B 端多端设计，参与调研、原型、视觉、研发协作与持续迭代。',
  },
  {
    period: '2020.12 - 2021.12',
    company: '惠州英凡科技有限公司',
    role: 'UI 设计师',
    detail:
      '负责用户研究、产品定位、信息架构、用户流程与界面视觉设计，协调客户沟通、方案推进与项目交付。',
  },
] as const

export function ResumeDialogContent() {
  return (
    <div className="px-sheet">
      <section className="px-sheet__group" aria-label="基本信息">
        <h3 className="px-sheet__heading">个人概览</h3>
        <div className="px-sheet__rows">
          <div className="px-sheet__row">
            <span className="px-sheet__meta">姓名与定位</span>
            <div>
              <p className="px-sheet__primary">邱宇 / Chitose</p>
              <p className="px-sheet__text">
                UI / UX 设计师，6 年设计经验，现居惠州，求职目标 UI 设计师（期望薪资 7-9K，行业不限，当前在职看机会）。
              </p>
            </div>
          </div>
          <div className="px-sheet__row">
            <span className="px-sheet__meta">核心能力</span>
            <div>
              <p className="px-sheet__text">
                用户建模、竞品拆解、信息架构、用户流程、交互原型、高保真视觉、设计规范、跨平台组件库、动效设计与研发协作。
              </p>
            </div>
          </div>
          <div className="px-sheet__row">
            <span className="px-sheet__meta">工具与 AI 协作</span>
            <div>
              <p className="px-sheet__text">
                Figma、After Effects、C4D，以及即梦、Lovart、Nano Banana 等 AIGC 工具，擅长将设计判断延伸到可运行的软件原型。
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-sheet__group" aria-label="工作经历">
        <h3 className="px-sheet__heading">工作经历</h3>
        <div className="px-sheet__rows">
          {RESUME_EXPERIENCE.map(item => (
            <div className="px-sheet__row" key={item.company}>
              <span className="px-sheet__meta">{item.period}</span>
              <div>
                <p className="px-sheet__primary">
                  {item.company} ({item.role})
                </p>
                <p className="px-sheet__text">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-sheet__group" aria-label="教育与证书">
        <h3 className="px-sheet__heading">教育背景与证书</h3>
        <div className="px-sheet__rows">
          <div className="px-sheet__row">
            <span className="px-sheet__meta">2018 - 2020</span>
            <div>
              <p className="px-sheet__primary">广州铁路职业技术学院</p>
              <p className="px-sheet__text">
                视觉传达设计专业（大专）。在校担任班长，负责社团宣传物料与舞台布置，获校级奖学金。
              </p>
            </div>
          </div>
          <div className="px-sheet__row">
            <span className="px-sheet__meta">资格证书</span>
            <div>
              <p className="px-sheet__text">高等学校英语应用能力 B 级、计算机四级。</p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-sheet__group" aria-label="联系方式">
        <h3 className="px-sheet__heading">直接联系</h3>
        <div className="px-sheet__contact-bar">
          <a className="px-sheet__contact-link" href="mailto:953092385@qq.com">
            <Mail size={15} aria-hidden="true" />
            <span>953092385@qq.com</span>
          </a>
          <a
            className="px-sheet__contact-link"
            href="https://github.com/Chitose11"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={15} aria-hidden="true" />
            <span>github.com/Chitose11</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a
            className="px-sheet__contact-link"
            href="https://www.jianlu365.com/"
            target="_blank"
            rel="noreferrer"
          >
            <span>简鹿办公官网</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}

const AI_BUILDS = [
  {
    title: 'World Cup Prediction',
    meta: '本地量化策略工作台',
    summary: '概率与 EV 分析、外部赛前情报、AI 推荐、风险校验与回测的 Electron 本地工作台。',
    href: 'https://github.com/Chitose11/World-Cup-prediction',
  },
  {
    title: 'FPS Sensitivity Flight Deck',
    meta: '个人 AI 编程实践',
    summary: '由邱宇使用 AI 制作的个人软件实践，可在 GitHub 查看公开仓库内容。',
    href: 'https://github.com/Chitose11/fps-sensitivity-flight-deck',
  },
] as const

export interface WorksIndexDialogContentProps {
  onSelectProject?: () => void
}

export function WorksIndexDialogContent({ onSelectProject }: WorksIndexDialogContentProps) {
  return (
    <div className="px-sheet">
      <section className="px-sheet__group" aria-label="产品设计案例">
        <h3 className="px-sheet__heading">产品案例档案（9 个真实项目）</h3>
        <div className="px-sheet__rows">
          {portfolioProjects.map(project => (
            <a
              key={project.slug}
              className="px-sheet__link-row"
              href={`#/project/${project.slug}`}
              onClick={() => onSelectProject?.()}
            >
              <div>
                <p className="px-sheet__primary">{project.title}</p>
                <span className="px-sheet__meta">{project.platform}</span>
              </div>
              <p className="px-sheet__text">{project.summary}</p>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <section className="px-sheet__group" aria-label="AI 辅助开发项目">
        <h3 className="px-sheet__heading">AI 辅助落地软件</h3>
        <div className="px-sheet__rows">
          {AI_BUILDS.map(item => (
            <a
              key={item.title}
              className="px-sheet__link-row"
              href={item.href}
              target="_blank"
              rel="noreferrer"
            >
              <div>
                <p className="px-sheet__primary">{item.title}</p>
                <span className="px-sheet__meta">{item.meta}</span>
              </div>
              <p className="px-sheet__text">{item.summary}</p>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
