"use client"

import { useEffect, useState, type CSSProperties } from "react"
import styles from "./word-roll.module.css"

const roles = [
  { emoji: "👋", text: "Réda." },
  { emoji: "🧑‍💻", text: "a software engineer." },
  { emoji: "🎮", text: "a gamer." },
  { emoji: "🤖", text: "an AI enthusiast." },
  { emoji: "🏃", text: "a runner." },
]

const holdMs = 2000
const rollMs = 530

export function WordRoll() {
  const [active, setActive] = useState(0)
  const previous = (active + roles.length - 1) % roles.length

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number

    function advance() {
      setActive(index => (index + 1) % roles.length)
      timer = window.setTimeout(advance, rollMs + holdMs)
    }

    function syncMotion() {
      window.clearTimeout(timer)
      setActive(0)
      if (!reducedMotion.matches) timer = window.setTimeout(advance, holdMs)
    }

    syncMotion()
    reducedMotion.addEventListener("change", syncMotion)
    return () => {
      window.clearTimeout(timer)
      reducedMotion.removeEventListener("change", syncMotion)
    }
  }, [])

  return (
    <>
      <span className="sr-only">{roles.map(({ text }) => `I'm ${text}`).join(" ")}</span>
      <span aria-hidden="true" className={styles.line} style={{ "--roll-duration": `${rollMs}ms` } as CSSProperties}>
        <span className={styles.prefix}>I'm</span>
        {roles.map(({ emoji, text }, index) => (
          <span
            key={text}
            className={styles.item}
            data-state={index === active ? "active" : index === previous ? "previous" : "next"}
          >
            <span className={styles.emoji}>{emoji}</span>
            <span className={`${styles.role} text-green-700 dark:text-green-400`}>{text}</span>
          </span>
        ))}
      </span>
    </>
  )
}
