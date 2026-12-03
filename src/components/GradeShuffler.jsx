import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Pause, Play } from 'lucide-react'

const TOPICS = [
  { label: 'Word problems', title: 'Multi-step word problems', example: '3 boxes of 8 pencils, then give away 5.' },
  { label: 'Fractions', title: 'Fractions & ratios', example: 'Three of four equal parts are shaded.' },
  { label: 'Negatives', title: 'Negative numbers', example: 'Start at zero and move 3 steps left to −3.' },
]

function TopicArtwork({ index }) {
  if (index === 0) {
    return (
      <div className="math-figure__steps" aria-hidden="true">
        <div><span>Group</span><strong>3 × 8</strong></div>
        <ArrowRight size={16} />
        <div><span>Subtract</span><strong>24 − 5</strong></div>
        <ArrowRight size={16} />
        <div><span>Left</span><strong>19</strong></div>
      </div>
    )
  }
  if (index === 1) {
    return (
      <div className="math-figure__fractions" aria-hidden="true">
        <div className="math-figure__fraction-bar"><i /><i /><i /><i /></div>
        <strong>¾</strong>
      </div>
    )
  }
  return (
    <div className="math-figure__number-line" aria-hidden="true">
      <span className="math-figure__number-move">← 3 steps</span>
      {['−4', '−3', '−2', '−1', '0', '1', '2'].map((tick) => (
        <span key={tick} className={tick === '−3' ? 'math-figure__number-target' : undefined}>{tick}</span>
      ))}
    </div>
  )
}

export default function GradeShuffler() {
  const figure = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [visible, setVisible] = useState(false)
  const topic = TOPICS[index]

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(figure.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !visible) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer
    function sync() {
      clearInterval(timer)
      if (!motion.matches) timer = setInterval(() => setIndex((current) => (current + 1) % TOPICS.length), 4400)
    }
    sync()
    motion.addEventListener('change', sync)
    return () => {
      clearInterval(timer)
      motion.removeEventListener('change', sync)
    }
  }, [playing, visible])

  return (
    <div ref={figure} className="math-figure">
      <div className="math-figure__controls" aria-label="Math topics">
        {TOPICS.map(({ label }, next) => (
          <button key={label} type="button" aria-pressed={index === next} onClick={() => { setPlaying(false); setIndex(next) }}>
            {label}
          </button>
        ))}
        <button type="button" className="math-figure__play" aria-label={playing ? 'Pause math topics' : 'Play math topics'} onClick={() => setPlaying(!playing)}>
          {playing ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
        </button>
      </div>
      <div key={topic.label} className="math-figure__scene" aria-live={playing ? 'off' : 'polite'}>
        <p className="math-figure__topic">{topic.title}</p>
        <TopicArtwork index={index} />
        <p className="math-figure__example">{topic.example}</p>
      </div>
    </div>
  )
}
