import { useEffect, useRef } from 'react'

const FRAME_WIDTH = 480
const FRAME_HEIGHT = 320
const COLUMNS = 6
const FRAME_COUNT = 30
const SPRITE_URL = '/images/scroll-sequence/frames.webp'

export default function ScrollSequence({ className = '', startInView = false, trackRef }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sprite = new Image()
    let visible = false
    let requestId = 0
    let lastFrame = -1
    let requestedSprite = false

    function draw() {
      requestId = 0
      const rect = canvas.getBoundingClientRect()
      const viewport = window.innerHeight
      const track = trackRef?.current
      const start = viewport * (startInView ? .65 : .92)
      let progress = (start - rect.top) / (start + rect.height * .5)

      if (track) {
        const stage = canvas.parentElement
        const stickyTop = Number.parseFloat(getComputedStyle(stage).top) || 0
        const trackRect = track.getBoundingClientRect()
        const travel = Math.max(1, trackRect.height - stage.offsetHeight)
        progress = (stickyTop - trackRect.top) / travel
      }

      progress = Math.max(0, Math.min(1, progress))
      const frame = Math.round(progress * (FRAME_COUNT - 1))
      if (frame === lastFrame) return
      lastFrame = frame
      context.drawImage(
        sprite,
        (frame % COLUMNS) * FRAME_WIDTH,
        Math.floor(frame / COLUMNS) * FRAME_HEIGHT,
        FRAME_WIDTH,
        FRAME_HEIGHT,
        0,
        0,
        FRAME_WIDTH,
        FRAME_HEIGHT,
      )
      canvas.dataset.ready = 'true'
      canvas.dataset.frame = frame
      if (track) track.dataset.chapter = Math.min(2, Math.floor(progress * 3))
    }

    function schedule() {
      if (visible && !motion.matches && sprite.naturalWidth && !requestId) {
        requestId = requestAnimationFrame(draw)
      }
    }

    function sync() {
      if (motion.matches) {
        cancelAnimationFrame(requestId)
        requestId = 0
        lastFrame = -1
        delete canvas.dataset.ready
        delete canvas.dataset.frame
        if (trackRef?.current) delete trackRef.current.dataset.chapter
        return
      }
      if (visible && !requestedSprite) {
        requestedSprite = true
        sprite.src = SPRITE_URL
      }
      schedule()
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })

    sprite.onload = schedule
    observer.observe(canvas)
    motion.addEventListener('change', sync)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      observer.disconnect()
      sprite.onload = null
      motion.removeEventListener('change', sync)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(requestId)
      delete canvas.dataset.ready
    }
  }, [startInView, trackRef])

  return (
    <canvas
      ref={canvasRef}
      className={`scroll-sequence ${className}`}
      width={FRAME_WIDTH}
      height={FRAME_HEIGHT}
      aria-hidden="true"
    />
  )
}
