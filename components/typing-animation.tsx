"use client"

import { useEffect, useState } from "react"

interface TypingAnimationProps {
  phrases: { emoji: string; text: string }[]
  typingSpeed?: number
  deletingSpeed?: number
  delayBetweenPhrases?: number
}

export function TypingAnimation({
  phrases,
  typingSpeed = 65,
  deletingSpeed = 32,
  delayBetweenPhrases = 2000,
}: TypingAnimationProps) {
  const [frame, setFrame] = useState<{ index: number; text: string } | null>(null)

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: number

    function start() {
      window.clearTimeout(timer)
      // Keep the full greeting visible until the first deletion.
      setFrame(null)
      if (motion.matches || !Intl.Segmenter || phrases.length < 2) return

      const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
      const lines = phrases.map(({ text }) => Array.from(segmenter.segment(text), part => part.segment))
      let index = 0
      let count = lines[0].length

      function erase() {
        count--
        if (count <= 0) {
          count = 0
          index = (index + 1) % lines.length
          setFrame({ index, text: "" })
          timer = window.setTimeout(type, 200)
          return
        }
        setFrame({ index, text: lines[index].slice(0, count).join("") })
        timer = window.setTimeout(erase, deletingSpeed)
      }

      function type() {
        const line = lines[index]
        count++
        setFrame({ index, text: line.slice(0, count).join("") })
        if (count >= line.length) {
          timer = window.setTimeout(erase, delayBetweenPhrases)
        } else {
          const delay = line[count - 1] === "," ? 180 : typingSpeed
          timer = window.setTimeout(type, delay)
        }
      }

      timer = window.setTimeout(erase, delayBetweenPhrases)
    }

    start()
    motion.addEventListener("change", start)
    return () => {
      window.clearTimeout(timer)
      motion.removeEventListener("change", start)
    }
  }, [phrases, typingSpeed, deletingSpeed, delayBetweenPhrases])

  const activeIndex = frame?.index ?? 0
  const phrase = phrases[activeIndex]
  if (!phrase) return null
  const text = frame?.text ?? phrase.text

  return (
    <>
      <span className="sr-only">{phrases.map(({ text }) => text).join(" ")}</span>
      <span aria-hidden="true" className="flex items-center gap-2">
        <span className="grid w-[1.2em] shrink-0 select-none place-items-center">
          {phrases.map(({ emoji }, index) => (
            <span
              key={index}
              className={`col-start-1 row-start-1 transition-[opacity,transform] duration-200 ease-in-out motion-reduce:transition-none ${
                index === activeIndex ? "scale-100 opacity-100" : "scale-90 opacity-0"
              }`}
            >
              {emoji}
            </span>
          ))}
        </span>
        <span className="whitespace-pre-wrap">
          {text}
          <span
            className={`ml-1 inline-block h-[0.85em] w-[3px] rounded-full bg-green-500 align-[-0.08em] motion-reduce:hidden ${
              text === phrase.text ? "animate-[pulse_1s_ease-in-out_infinite]" : ""
            }`}
          />
        </span>
      </span>
    </>
  )
}
