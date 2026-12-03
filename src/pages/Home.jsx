import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, ArrowUpRight, Phone } from 'lucide-react'
import { useEditorSelection } from '../context/EditorSelectionContext.jsx'
import { useSiteConfig } from '../context/SiteConfigContext.jsx'
import Editable from '../components/editor/Editable.jsx'
import CustomBlocks from '../components/editor/CustomBlocks.jsx'
import { runAnimationPreset } from '../lib/animationPresets.js'
import { fillGradeTemplate } from '../lib/grades.js'
import GradeShuffler from '../components/GradeShuffler.jsx'
import MathRain from '../components/MathRain.jsx'
import SchedulerDemo from '../components/SchedulerDemo.jsx'
import ScrollArtwork from '../components/ScrollArtwork.jsx'
import NextAvailability from '../components/NextAvailability.jsx'
import DonateBanner from '../components/DonateBanner.jsx'

const FEATURE_DEMOS = [
  { Demo: GradeShuffler, to: '/services', label: 'Explore math help' },
  { Demo: MathRain, to: '/approach', label: 'See the tutoring approach' },
  { Demo: SchedulerDemo, to: '/booking', label: 'Book a free session' },
]

/* ---------------- Hero ---------------- */
function Hero() {
  const { config } = useSiteConfig()
  const heroRef = useRef(null)
  const { animation, animationSpeed } = config.elementStyles?.['home.hero'] || {}
  const g = (text) => fillGradeTemplate(text, config.booking.minGrade, config.booking.maxGrade)

  useEffect(() => {
    if (!animation || animation === 'none' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      runAnimationPreset(animation, '.home-hero__title > span', { speed: animationSpeed })
    }, heroRef)
    return () => ctx.revert()
  }, [animation, animationSpeed])

  return (
    <section ref={heroRef} data-editor-id="home.hero" data-editor-kind="section" data-editor-label="Hero Section" className="home-hero">
      <div className="home-hero__grid">
        <div className="home-hero__copy">
          <Editable id="home.hero.eyebrow" as="p" contentPath="hero.eyebrow" label="Hero Eyebrow" className="home-hero__eyebrow">
            {g(config.hero.eyebrow)}
          </Editable>
          <h1 className="home-hero__title font-serif">
            <Editable id="home.hero.line1" as="span" contentPath="hero.line1" label="Hero Headline (Line 1)" className="block">
              {config.hero.line1}
            </Editable>
            <Editable id="home.hero.line2" as="span" contentPath="hero.line2" label="Hero Headline (Line 2)" className="block italic text-primary">
              {config.hero.line2}
            </Editable>
          </h1>

          <Editable id="home.hero.subtext" as="p" contentPath="hero.subtext" label="Hero Subtext" className="home-hero__description">
            {g(config.hero.subtext)}
          </Editable>

          <div className="home-hero__actions">
            <Link to="/booking" className="home-hero__book">
              <Editable id="home.hero.ctaLabel" as="span" contentPath="home.heroCtaLabel" label="Hero CTA Button">{config.home.heroCtaLabel}</Editable>
              <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
            </Link>
            <a href={`tel:${config.contact.phoneTel}`} className="home-hero__phone">
              <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
              {config.contact.phone}
            </a>
          </div>
          <NextAvailability />
          <CustomBlocks sectionId="home.hero" className="space-y-2 mt-6 text-ink" />
        </div>

        <div className="home-hero__visual">
          <ScrollArtwork className="home-hero__image" startInView>
            <Editable
              id="home.hero.imageUrl" kind="image" as="img" contentPath="home.hero.imageUrl" label="Hero Artwork"
              src={config.hero.imageUrl}
              alt="Handwritten math exercises and a coordinate graph on graph paper"
              width="1536" height="1024" fetchPriority="high"
            />
          </ScrollArtwork>
          <div className="home-hero__price">
            <Editable id="home.hero.pillPrefix" as="span" contentPath="hero.pillPrefix" label="Hero Price" className="home-hero__amount font-serif">
              {config.hero.pillPrefix}
            </Editable>
            <Editable id="home.hero.pillText" as="span" contentPath="hero.pillText" label="Hero Price Description" className="home-hero__price-note">
              {config.hero.pillText}
            </Editable>
          </div>
        </div>
      </div>

      <a href="#home-features" className="home-hero__scroll">
        <Editable id="home.hero.scrollLabel" as="span" contentPath="hero.scrollLabel" label="Hero Scroll Label">
          {config.hero.scrollLabel}
        </Editable>
        <span aria-hidden="true">↓</span>
      </a>
    </section>
  )
}

/* ---------------- Features ---------------- */
function Features() {
  const sectionRef = useRef(null)
  const { config } = useSiteConfig()
  const editor = useEditorSelection()
  const cards = config.home.featureCards
  const fs = config.home.featuresSection
  const g = (text) => fillGradeTemplate(text, config.booking.minGrade, config.booking.maxGrade)

  useEffect(() => {
    const style = config.elementStyles?.['home.features.cards'] || {}
    const headingStyle = config.elementStyles?.['home.features.heading'] || {}
    const ctx = gsap.context(() => {
      runAnimationPreset(style.animation || 'stagger', '.feature-card', {
        speed: style.animationSpeed, stagger: 0.15, distance: 40,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 90%', once: true },
      })
      runAnimationPreset(headingStyle.animation || 'stagger', '.feature-heading > *', {
        speed: headingStyle.animationSpeed, stagger: 0.08, distance: 30,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 95%', once: true },
      })
    }, sectionRef)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section id="home-features" ref={sectionRef} className="relative scroll-mt-24 border-t border-divider py-16 sm:py-24 px-6 sm:px-10 lg:px-16">
      <div className="home-features-layout max-w-7xl mx-auto">
        <div data-editor-id="home.features.heading" data-editor-kind="section" data-editor-label="Features Heading (Animation)" className="feature-heading max-w-3xl mb-8 sm:mb-12">
          <Editable id="home.featuresSection.eyebrow" as="span" contentPath="home.featuresSection.eyebrow" label="Features Eyebrow" className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">
            {fs.eyebrow}
          </Editable>
          <h2 className="font-serif font-semibold text-5xl sm:text-6xl md:text-7xl text-ink mt-3 leading-[0.95] tracking-tight">
            <Editable id="home.featuresSection.heading1" as="span" contentPath="home.featuresSection.heading1" label="Features Heading (Line 1)">
              {fs.heading1}
            </Editable>
            <Editable id="home.featuresSection.heading2" as="span" contentPath="home.featuresSection.heading2" label="Features Heading (Line 2)" className="block font-serif italic font-medium text-primary-dark mt-1">
              {fs.heading2}
            </Editable>
          </h2>
          <CustomBlocks sectionId="home.features.heading" />
        </div>

        <div data-editor-id="home.features.cards" data-editor-kind="section" className="home-feature-list grid gap-6">
          {cards.map((card, idx) => {
            const feature = FEATURE_DEMOS[idx]
            return (
              <article
                key={idx}
                data-editor-id="home.features.cards"
                className="feature-card group relative bg-surface border border-divider rounded-5xl p-4 sm:p-7 hover:border-primary/40 transition-colors duration-500 shadow-sm hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="flex items-center justify-between mb-6">
                  <Editable id={`home.featureCards.${idx}.eyebrow`} contentPath={`home.featureCards.${idx}.eyebrow`} label={`Feature Card ${idx + 1} Eyebrow`} as="span" className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted" deletableArrayPath="home.featureCards" deletableIndex={idx}>
                    {card.eyebrow}
                  </Editable>
                </div>
                {feature && <feature.Demo />}
                <div className="mt-6">
                  <Editable id={`home.featureCards.${idx}.heading`} contentPath={`home.featureCards.${idx}.heading`} label={`Feature Card ${idx + 1} Heading`} as="h3" className="font-display font-bold text-2xl text-ink leading-tight" deletableArrayPath="home.featureCards" deletableIndex={idx}>
                    {card.heading}
                  </Editable>
                  <Editable id={`home.featureCards.${idx}.sub`} contentPath={`home.featureCards.${idx}.sub`} label={`Feature Card ${idx + 1} Subheading`} as="p" className="font-serif italic text-primary-dark text-sm mt-1" deletableArrayPath="home.featureCards" deletableIndex={idx}>
                    {g(card.sub)}
                  </Editable>
                  <Editable id={`home.featureCards.${idx}.text`} contentPath={`home.featureCards.${idx}.text`} label={`Feature Card ${idx + 1} Body Text`} as="p" className="text-muted text-[15px] mt-4 leading-relaxed" deletableArrayPath="home.featureCards" deletableIndex={idx}>
                    {card.text}
                  </Editable>
                </div>
                {feature && (
                  <Link to={feature.to} className={`home-feature-link ${editor ? '' : 'home-feature-link--stretched'}`}>
                    {feature.label} <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                )}
              </article>
            )
          })}
        </div>
        <CustomBlocks sectionId="home.features.cards" />
      </div>
    </section>
  )
}

/* ---------------- Scroll-linked stats ---------------- */
function StatsStrip() {
  const trackRef = useRef(null)
  const { config } = useSiteConfig()
  const { stats } = config
  const metrics = [
    { value: `${stats.sessions}+`, key: 'sessionsLabel' },
    { value: `${stats.freePercent}%`, key: 'freePercentLabel' },
    { value: `${stats.replyHours} hr`, key: 'replyHoursLabel' },
  ]

  return (
    <section ref={trackRef} className="stats-track" aria-label="Tutoring at a glance">
      <div className="stats-stage">
        <ScrollArtwork className="stats-artwork" trackRef={trackRef} />
        <div className="stats-scrim" />
        <dl className="stats-metrics">
          {metrics.map(({ key, value }) => (
            <div key={key}>
              <Editable id={`stats.${key}`} as="dt" contentPath={`stats.${key}`} label="Tutoring statistic label">
                {stats[key]}
              </Editable>
              <dd className="font-serif">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ---------------- Final CTA ---------------- */
function FinalCta() {
  const { config } = useSiteConfig()
  const cta = config.home.finalCta
  return (
    <section data-editor-id="home.finalCta" data-editor-kind="section" data-editor-label="Final CTA Section (Animation)" className="relative py-20 sm:py-28 px-6 sm:px-10 lg:px-16">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-ink tracking-tight">
          <Editable id="home.finalCta.heading1" as="span" contentPath="home.finalCta.heading1" label="Final CTA Headline (Line 1)">{cta.heading1}</Editable>
          <Editable id="home.finalCta.heading2" as="span" contentPath="home.finalCta.heading2" label="Final CTA Headline (Line 2)" className="block font-serif italic font-medium text-primary-dark mt-1">
            {cta.heading2}
          </Editable>
        </h2>
        <Link
          to="/booking"
          className="magnetic-btn mt-8 inline-flex items-center gap-2 bg-primary text-white font-semibold px-7 py-4 rounded-full shadow-xl shadow-primary/30"
        >
          <Editable id="home.finalCta.ctaLabel" as="span" contentPath="home.finalCta.ctaLabel" label="Final CTA Button">{cta.ctaLabel}</Editable>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <CustomBlocks sectionId="home.finalCta" />
      </div>
    </section>
  )
}

export default function Home() {
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <Hero />
      <Features />
      <StatsStrip />
      <DonateBanner />
      <FinalCta />
    </>
  )
}
