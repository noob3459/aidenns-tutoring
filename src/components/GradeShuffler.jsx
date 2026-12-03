import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight } from 'lucide-react'

const TOPICS = [
  { title: 'Word problems', example: 'Three boxes of eight pencils, minus five.' },
  { title: 'Fractions & ratios', example: 'Three of four equal parts are shaded.' },
  { title: 'Negative numbers', example: 'Start at zero and move three steps left.' },
]

function TopicArtwork({ index }) {
  if (index === 0) {
    return (
      <div className="math-demo__equation" aria-label="Three times eight, minus five, equals nineteen">
        <strong>3 × 8</strong>
        <ArrowRight aria-hidden="true" size={14} />
        <strong>24 − 5</strong>
        <ArrowRight aria-hidden="true" size={14} />
        <strong>19</strong>
      </div>
    )
  }
  if (index === 1) {
    return (
      <div className="math-demo__fraction">
        <div className="math-demo__fraction-bar" aria-hidden="true"><i /><i /><i /><i /></div>
        <strong>¾</strong>
      </div>
    )
  }
  return (
    <div className="math-demo__line" aria-label="A number line from minus four to two, with minus three highlighted">
      <span className="math-demo__travel" aria-hidden="true">← 3 steps</span>
      {['−4', '−3', '−2', '−1', '0', '1', '2'].map((tick) => (
        <span className="math-demo__tick" key={tick} aria-hidden="true">{tick}</span>
      ))}
    </div>
  )
}

export default function GradeShuffler() {
  const demo = useRef(null)
  const [index, setIndex] = useState(0)
  const topic = TOPICS[index]

  useEffect(() => {
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      function sync({ progress }) {
        setIndex(Math.min(TOPICS.length - 1, Math.floor(progress * TOPICS.length)))
      }

      ScrollTrigger.create({
        trigger: demo.current,
        start: 'top 88%',
        end: 'bottom 34%',
        onUpdate: sync,
        onRefresh: sync,
      })

      return () => setIndex(0)
    }, demo)
    return () => motion.revert()
  }, [])

  return (
    <div ref={demo} className="math-demo">
      <div className="math-demo__header">
        <span>Practice board</span>
        <div className="math-demo__progress" aria-hidden="true">
          {TOPICS.map(({ title }, step) => <i key={title} data-current={step === index} />)}
        </div>
      </div>
      <div className="math-demo__scene" key={topic.title}>
        <p className="math-demo__title">{topic.title}</p>
        <TopicArtwork index={index} />
        <p className="math-demo__caption">{topic.example}</p>
      </div>
    </div>
  )
}
