import { useEffect, useRef } from 'react'
import { useParallaxStage } from './context'

export interface CornerChromeProps {
  /** Top-left brand wordmark (clicking scrolls cleanly back to p = 0) */
  brandLabel?: string
  /** Optional secondary Latin brand mark beside the wordmark */
  brandSubLabel?: string
  /** Opens the native <dialog> Resume sheet */
  onOpenResume: () => void
  /** Opens the native <dialog> Works Index sheet */
  onOpenWorks: () => void
  resumeLabel?: string
  worksLabel?: string
  /** Scroll progress threshold above which the minimal corner chrome reveals (default: 0.03) */
  revealThreshold?: number
}

export function CornerChrome({
  brandLabel = '邱宇',
  brandSubLabel = 'CHITOSE',
  onOpenResume,
  onOpenWorks,
  resumeLabel = '完整简历',
  worksLabel = '全部作品',
  revealThreshold = 0.03,
}: CornerChromeProps) {
  const { progress, activeTheme, scrollToProgress } = useParallaxStage()
  const headerRef = useRef<HTMLElement | null>(null)

  const isVisible = progress > revealThreshold

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    el.inert = !isVisible
  }, [isVisible])

  return (
    <header
      ref={headerRef}
      aria-label="页面导航"
      aria-hidden={!isVisible ? 'true' : undefined}
      className={[
        'px-chrome',
        activeTheme === 'light' ? 'px-chrome--light' : 'px-chrome--dark',
        isVisible ? 'px-chrome--visible' : 'px-chrome--hidden',
      ].join(' ')}
    >
      <button
        type="button"
        className="px-chrome__brand brand-mark"
        onClick={() => scrollToProgress(0)}
        aria-label="返回顶部"
      >
        <span>{brandLabel}</span>
        {brandSubLabel ? (
          <span className="px-chrome__brand-sub">{brandSubLabel}</span>
        ) : null}
      </button>

      <div className="px-chrome__actions">
        <button
          type="button"
          className="px-chrome__action px-chrome__action--secondary"
          onClick={onOpenWorks}
        >
          {worksLabel}
        </button>
        <button
          type="button"
          className="px-chrome__action px-chrome__action--primary"
          onClick={onOpenResume}
        >
          {resumeLabel}
        </button>
      </div>
    </header>
  )
}
