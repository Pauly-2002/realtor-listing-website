import { useEffect, useRef, useState } from 'react'

function Counter({ target, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const start = performance.now()
          const animate = (now) => {
            const elapsed = now - start
            const progress = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            setCount(Math.floor(eased * target))
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        }
      },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, duration])

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

const stats = [
  { label: 'Properties Listed', target: 1240, suffix: '+' },
  { label: 'Happy Clients', target: 3800, suffix: '+' },
  { label: 'Expert Agents', target: 85, suffix: '+' },
  { label: 'Years Experience', target: 15, suffix: '' }
]

export default function StatsCounter({ dark = false }) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 ${dark ? '' : ''}`}>
      {stats.map(stat => (
        <div key={stat.label} className="text-center">
          <p className={`text-4xl font-extrabold mb-1 ${dark ? 'text-white' : 'text-primary'}`}>
            <Counter target={stat.target} suffix={stat.suffix} />
          </p>
          <p className={`text-sm font-semibold ${dark ? 'text-gray-300' : 'text-gray-500'}`}>
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  )
}
