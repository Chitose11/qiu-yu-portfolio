import { useEffect } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { portfolioProjects, projectBySlug } from './projectData'
import { ScrollReveal } from './components/ScrollReveal'

type ProjectDetailPageProps = {
  slug: string
}

export function ProjectDetailPage({ slug }: ProjectDetailPageProps) {
  const reduceMotion = useReducedMotion()
  const project = projectBySlug.get(slug)
  const projectIndex = portfolioProjects.findIndex(item => item.slug === slug)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = project ? `${project.title} | 邱宇作品集` : '项目未找到 | 邱宇作品集'
    return () => {
      document.title = '邱宇 · Chitose | UI / UX 设计师'
    }
  }, [project])

  if (!project) {
    return (
      <main className="case-not-found">
        <a className="case-not-found__brand" href="#/">
          <img src="./assets/logo.svg" alt="" aria-hidden="true" />
          <span>邱宇</span>
        </a>
        <h1>这个项目档案不存在。</h1>
        <a className="case-not-found__back" href="#/">
          <ArrowLeft aria-hidden="true" /> 返回首页
        </a>
      </main>
    )
  }

  const nextProject = portfolioProjects[(projectIndex + 1) % portfolioProjects.length]
  const prevProject = portfolioProjects[(projectIndex - 1 + portfolioProjects.length) % portfolioProjects.length]

  return (
    <div
      className="case-page"
      style={
        {
          '--case-accent': project.accent,
          '--case-soft': project.accentSoft,
        } as React.CSSProperties
      }
    >
      <header className="case-corner-header">
        <a className="case-corner-header__brand" href="#/" aria-label="返回邱宇作品集首页">
          <img src="./assets/logo.svg" alt="" aria-hidden="true" />
          <span>邱宇</span>
        </a>
        <div className="case-corner-header__actions">
          <a className="case-corner-header__action" href="#/">
            <ArrowLeft aria-hidden="true" /> 返回主页
          </a>
          <a className="case-corner-header__action case-corner-header__action--accent" href={`#/project/${nextProject.slug}`}>
            下一案例 <ArrowRight aria-hidden="true" />
          </a>
        </div>
      </header>

      <main>
        <section className="case-hero">
          <div className="case-hero__ambient" aria-hidden="true" />
          <div className="case-hero__inner">
            <motion.div
              className="case-hero__copy"
              initial={reduceMotion ? false : { opacity: 0, y: 36, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
            >
              <h1>{project.title}</h1>
              <p className="case-hero__english">{project.englishTitle}</p>
              <p className="case-hero__summary">{project.summary}</p>
              {project.external && (
                <a className="case-external" href={project.external.href} target="_blank" rel="noreferrer">
                  {project.external.label}
                  <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </motion.div>

            <motion.figure
              className="case-hero__media"
              initial={reduceMotion ? false : { opacity: 0.25, y: 52, clipPath: 'inset(14% 0 0 0 round 18px)' }}
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0 round 18px)' }}
              transition={{ duration: 0.95, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <img src={project.cover} alt={project.coverAlt} fetchPriority="high" />
            </motion.figure>

            <motion.dl
              className="case-meta"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
            >
              <div>
                <dt>类型</dt>
                <dd>{project.category}</dd>
              </div>
              <div>
                <dt>平台</dt>
                <dd>{project.platform}</dd>
              </div>
              <div>
                <dt>职责</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>真实素材</dt>
                <dd>{project.sourceCount} 张界面与规范图</dd>
              </div>
            </motion.dl>
          </div>
        </section>

        <section className="case-brief" aria-labelledby="case-brief-title">
          <ScrollReveal variant="title" amount={0.35}>
            <h2 id="case-brief-title">设计判断与结构思路</h2>
          </ScrollReveal>
          <div className="case-brief__ledger">
            {[
              ['设计挑战', project.challenge],
              ['组织方式', project.approach],
              ['素材覆盖', project.coverage],
            ].map(([title, body], index) => (
              <ScrollReveal variant="row" delay={index * 0.07} amount={0.45} key={title}>
                <article className="case-brief__row">
                  <h3>{title}</h3>
                  <p>{body}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </section>

        <div className="case-sections">
          {project.sections.map((section, sectionIndex) => (
            <section
              className="case-gallery"
              aria-labelledby={`${project.slug}-section-${sectionIndex}`}
              key={section.title}
            >
              <div className="case-gallery__heading">
                <ScrollReveal variant="title" amount={0.35}>
                  <h2 id={`${project.slug}-section-${sectionIndex}`}>{section.title}</h2>
                </ScrollReveal>
                <ScrollReveal variant="copy" delay={0.08} amount={0.5}>
                  <p>{section.intro}</p>
                </ScrollReveal>
              </div>

              <div
                className={`case-gallery__grid ${section.images.length === 1 ? 'case-gallery__grid--single' : ''}`}
              >
                {section.images.map((image, imageIndex) => (
                  <ScrollReveal
                    className={
                      section.images.length === 1 || imageIndex % 3 === 0
                        ? 'case-shot-wrap case-shot-wrap--wide'
                        : 'case-shot-wrap'
                    }
                    variant="detail"
                    delay={(imageIndex % 2) * 0.06}
                    amount={0.12}
                    key={image.src}
                  >
                    <figure className="case-shot">
                      <a
                        href={image.src}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`新标签查看原图：${image.caption}`}
                      >
                        <img src={image.src} alt={image.alt} loading="lazy" />
                      </a>
                      <figcaption>{image.caption}</figcaption>
                    </figure>
                  </ScrollReveal>
                ))}
              </div>
            </section>
          ))}
        </div>

        <nav className="case-footer-nav" aria-label="相邻案例导航">
          <a className="case-footer-nav__prev" href={`#/project/${prevProject.slug}`}>
            <span className="case-footer-nav__dir">
              <ArrowLeft aria-hidden="true" /> 上一个项目
            </span>
            <strong>{prevProject.title}</strong>
          </a>
          <a
            className="case-footer-nav__next"
            href={`#/project/${nextProject.slug}`}
            style={{ '--next-accent': nextProject.accent } as React.CSSProperties}
          >
            <span className="case-footer-nav__dir">
              下一个项目 <ArrowRight aria-hidden="true" />
            </span>
            <strong>{nextProject.title}</strong>
            <span className="case-footer-nav__cat">{nextProject.category}</span>
          </a>
        </nav>
      </main>
    </div>
  )
}
