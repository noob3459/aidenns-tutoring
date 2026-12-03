import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export default function ScrollArtwork({ className = '', startInView = false, trackRef, children }) {
  const artworkRef = useRef(null)

  useEffect(() => {
    const artwork = artworkRef.current
    const track = trackRef?.current
    const stage = artwork.parentElement
    const media = gsap.matchMedia()

    media.add({
      motion: '(prefers-reduced-motion: no-preference)',
      tall: '(min-height: 34rem)',
    }, ({ conditions }) => {
      if (!conditions.motion) return

      const pinned = track && conditions.tall
      gsap.fromTo(artwork, { scale: 1, xPercent: 0, yPercent: 0 }, {
        scale: pinned ? 1.24 : 1.17,
        xPercent: -3,
        yPercent: 2,
        ease: 'none',
        scrollTrigger: {
          trigger: track || stage,
          start: pinned ? () => `top top+=${getComputedStyle(stage).top}` : startInView ? 'top 65%' : 'top bottom',
          end: pinned ? () => `+=${Math.max(1, track.offsetHeight - stage.offsetHeight)}` : 'bottom top',
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          if (track) track.dataset.chapter = Math.min(2, Math.floor(this.progress() * 3))
        },
      })

      return () => {
        if (track) delete track.dataset.chapter
      }
    })

    return () => media.revert()
  }, [startInView, trackRef])

  return (
    <div ref={artworkRef} className={`scroll-artwork ${className}`}>
      {children ?? <img src="/images/hero-image-v2.png" alt="" width="1536" height="1024" loading="lazy" />}
    </div>
  )
}
