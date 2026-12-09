import { useEffect, useState } from 'react'
import './GlobalCounters.css'

const YEAR = 2026

const ANNUAL_BIRTHS = 132_503_469
const ANNUAL_DEATHS = 63_637_314

const POPULATION_START = 8_266_245_291
const POPULATION_END = 8_335_111_500

const formatNumber = (value: number) =>
  Math.floor(value).toLocaleString('en-US')

function getCounters() {
  const now = new Date()

  const yearStart = Date.UTC(YEAR, 0, 1)
  const nextYearStart = Date.UTC(YEAR + 1, 0, 1)

  const yearDuration = (nextYearStart - yearStart) / 1000

  const elapsedYear = Math.max(
    0,
    Math.min((now.getTime() - yearStart) / 1000, yearDuration)
  )

  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime()

  const elapsedToday = Math.max(
    0,
    (now.getTime() - todayStart) / 1000
  )

  const birthRate = ANNUAL_BIRTHS / yearDuration
  const deathRate = ANNUAL_DEATHS / yearDuration

  const population =
    POPULATION_START +
    (POPULATION_END - POPULATION_START) *
      (elapsedYear / yearDuration)

  return {
    population,
    birthsToday: birthRate * elapsedToday,
    deathsToday: deathRate * elapsedToday,
    growthToday: (birthRate - deathRate) * elapsedToday,
    birthsYear: birthRate * elapsedYear,
    deathsYear: deathRate * elapsedYear,
  }
}

export default function GlobalCounters() {
  const [stats, setStats] = useState(getCounters)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStats(getCounters())
    }, 1000)

    return () => window.clearInterval(timer)
  }, [])

  const cards = [
    {
      label: 'WORLD POPULATION',
      value: formatNumber(stats.population),
      icon: '🌎',
      description: 'Estimated people alive',
    },
    {
      label: 'BIRTHS TODAY',
      value: formatNumber(stats.birthsToday),
      icon: '👶',
      description: 'Estimated births worldwide',
    },
    {
      label: 'DEATHS TODAY',
      value: formatNumber(stats.deathsToday),
      icon: '◉',
      description: 'Estimated deaths worldwide',
    },
    {
      label: 'POPULATION GROWTH',
      value: `+${formatNumber(stats.growthToday)}`,
      icon: '↗',
      description: 'Births minus deaths today',
    },
  ]

  return (
    <section className="global-intelligence">
      <div className="global-heading">
        <div>
          <p className="eyebrow">GLOBAL INTELLIGENCE NETWORK</p>
          <h3>World in Motion</h3>
          <p className="global-description">
            A continuously updating view of our changing world.
          </p>
        </div>

        <span className="global-live">
          <span className="global-live-dot" />
          LIVE ESTIMATES
        </span>
      </div>

      <div className="global-counter-grid">
        {cards.map(card => (
          <article className="global-counter-card" key={card.label}>
            <div className="global-card-top">
              <span className="global-card-icon">{card.icon}</span>
              <span className="global-card-indicator">●</span>
            </div>

            <p className="global-card-label">{card.label}</p>

            <strong className="global-card-value">
              {card.value}
            </strong>

            <p className="global-card-description">
              {card.description}
            </p>
          </article>
        ))}
      </div>

      <div className="global-counter-footer">
        <span>2026 DEMOGRAPHIC PROJECTIONS</span>
        <span>UN WORLD POPULATION PROSPECTS 2024</span>
      </div>
    </section>
  )
}