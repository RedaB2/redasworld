"use client"

import Image from "next/image"
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, GripHorizontal, Play, RotateCcw, Shuffle, X } from "lucide-react"
import styles from "./scrapbook.module.css"

const memories = [
  {
    photo: "adobe",
    alt: "Outside the Adobe office in San Jose at night",
    caption: "12 weeks at Adobe",
    date: "Aug 2026",
    title: "12 weeks at Adobe",
    story: "I built a tool that turns multimodal content into text for Adobe’s customer data platform. I even got to file a patent along the way.",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7496600767122812929",
  },
  {
    photo: "community",
    alt: "With Sam Altman at OpenAI’s community night",
    caption: "Sam & me in SF",
    date: "Sep 2026",
    title: "I met Sam Altman",
    story: "I asked Sam for a video instead of a selfie at OpenAI’s GPT-6 community night in San Francisco. Pretty surreal night. 🦦",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7506426141344305152",
  },
  {
    photo: "research",
    alt: "Our team presenting our bird behavior research at USC",
    caption: "USC deep learning",
    date: "Dec 2025",
    title: "Deep learning at USC",
    story: "For one of my hardest classes at USC, we trained a model to predict how ruff birds behave. Our results beat the published baseline!",
    href: "https://www.linkedin.com/feed/update/urn:li:share:7401518971881156608",
  },
  {
    photo: "hackathon",
    alt: "Presenting FlowState to the hackathon judges",
    caption: "2nd at USC × Lovable",
    date: "Nov 2025",
    title: "2nd place at USC × Lovable",
    story: "Jainam and I built FlowState and a bot named Vibes to help people practice interview problems. We took second in the context engineering category.",
    href: "https://www.linkedin.com/feed/update/urn:li:ugcPost:7394497644485611522",
  },
  {
    photo: "youtube",
    alt: "Holding a blue scoop up to the camera",
    caption: "hello world youtube",
    date: "YouTube",
    title: "hello world youtube",
    story: "I do leave my desk sometimes. Here’s a little of what my life looks like outside of code and video games.",
    href: "https://www.youtube.com/watch?v=o26RSEnEgBs",
  },
  {
    photo: "interns",
    alt: "A group photo with my fellow Adobe interns",
    caption: "Summer in San Jose",
    date: "May 2026",
    title: "Off to San Jose",
    story: "I found out I’d be spending the summer at Adobe as a software engineering intern. This one meant a lot to me.",
    href: "https://www.linkedin.com/feed/update/urn:li:activity:7460358217160884226",
  },
]

type Memory = (typeof memories)[number]

function Photo({ memory, large = false }: { memory: Memory; large?: boolean }) {
  return (
    <span className={styles.photo} data-photo={memory.photo}>
      <Image
        fill
        src={`/scrapbook/${memory.photo}.jpg`}
        sizes={large ? "(max-width: 520px) 90vw, 460px" : "(max-width: 540px) 42vw, 200px"}
        alt={large ? memory.alt : ""}
        draggable={false}
      />
      {!large && memory.photo === "youtube" && <span className={styles.play}><Play size={14} fill="currentColor" /></span>}
    </span>
  )
}

function Caption({ memory, large = false }: { memory: Memory; large?: boolean }) {
  if (memory.photo !== "youtube") return large ? memory.title : memory.caption
  return <>hello <del>world</del> youtube</>
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

type OpenPrintProps = {
  order: Memory[]
  initial: number
  grid: RefObject<HTMLUListElement | null>
  onClose: () => void
}

function OpenPrint({ order, initial, grid, onClose }: OpenPrintProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(initial)
  const [direction, setDirection] = useState(0)
  const memory = order[index]

  function turn(by: number) {
    setDirection(by)
    setIndex(current => (current + by + order.length) % order.length)
    dialog.current?.scrollTo(0, 0)
  }

  // Animate between the actual print and the centered sheet, even after a shuffle.
  function travel(closing: boolean) {
    const sheet = dialog.current!
    const print = grid.current?.children[index]
    if (reducedMotion() || !print) return
    const source = print.getBoundingClientRect()
    const rect = sheet.getBoundingClientRect()
    const x = source.left + source.width / 2 - rect.left - rect.width / 2
    const y = source.top + source.height / 2 - rect.top - rect.height / 2
    const angle = getComputedStyle(print).getPropertyValue("--angle")
    return sheet.animate(
      [
        { transform: `translate(${x}px, ${y}px) rotate(${angle}) scale(${source.width / rect.width})`, opacity: 0.45 },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: closing ? 230 : 380,
        direction: closing ? "reverse" : "normal",
        easing: closing ? "ease-in" : "cubic-bezier(.2,.82,.22,1)",
      },
    )
  }

  useLayoutEffect(() => {
    const sheet = dialog.current!
    sheet.showModal()
    travel(false)
    return () => sheet.close()
  }, [])

  function dismiss() {
    const sheet = dialog.current!
    if (sheet.dataset.closing) return
    sheet.dataset.closing = "true"
    const animation = travel(true)
    if (animation) animation.onfinish = onClose
    else onClose()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-label={memory.title}
      onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault()
          if (event.target instanceof HTMLAnchorElement) event.currentTarget.focus({ preventScroll: true })
          turn(event.key === "ArrowLeft" ? -1 : 1)
        }
        if (event.key === "k" && (event.metaKey || event.ctrlKey)) event.stopPropagation()
      }}
    >
      <div className={styles.sheet}>
        <button type="button" className={styles.close} aria-label="Close photo" onClick={dismiss}><X size={20} /></button>
        <div
          className={styles.pages}
          onTouchStart={({ touches }) => {
            swipe.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null
          }}
          onTouchEnd={({ changedTouches }) => {
            if (!swipe.current) return
            const dx = changedTouches[0].clientX - swipe.current.x
            const dy = changedTouches[0].clientY - swipe.current.y
            if (Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.5)) turn(dx < 0 ? 1 : -1)
            swipe.current = null
          }}
        >
          {/* All pages share a grid cell so longer stories never move the controls. */}
          {order.map(item => (
            <article
              key={item.photo}
              className={styles.story}
              inert={item !== memory}
              data-turn={item === memory ? direction : undefined}
            >
              <Photo memory={item} large />
              <div className={styles.copy}>
                <span className={styles.date}>{item.date}</span>
                <h3><Caption memory={item} large /></h3>
                <p>{item.story}</p>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.photo === "youtube" ? "Watch on YouTube" : "Read on LinkedIn"} <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className={styles.pager}>
          <button type="button" aria-label="Previous photo" onClick={() => turn(-1)}><ArrowLeft size={19} /></button>
          <span aria-live="polite" aria-atomic="true">
            <span className="sr-only">{memory.title}, photo </span>{index + 1} / {order.length}
          </span>
          <button type="button" aria-label="Next photo" onClick={() => turn(1)}><ArrowRight size={19} /></button>
        </div>
      </div>
    </dialog>
  )
}

type Drag = { pointer: number; x: number; y: number; slot: HTMLElement; target: HTMLElement | null }

export default function Scrapbook() {
  const [order, setOrder] = useState(memories)
  const [opened, setOpened] = useState<number | null>(null)
  const [announcement, setAnnouncement] = useState("")
  const grid = useRef<HTMLUListElement>(null)
  const shuffleButton = useRef<HTMLButtonElement>(null)
  const drag = useRef<Drag | null>(null)
  const moved = useRef(false)
  const previous = useRef(new Map<Element, DOMRect>())
  const dirty = order.some((memory, index) => memory !== memories[index])

  function arrange(next: Memory[], message: string) {
    for (const slot of Array.from(grid.current!.children)) {
      previous.current.set(slot, slot.getBoundingClientRect())
      for (const animation of slot.getAnimations()) animation.cancel()
    }
    setOrder(next)
    setAnnouncement(message)
  }

  // Keyed slots keep focus. Animate each one from its previous screen position.
  useLayoutEffect(() => {
    previous.current.forEach((from, slot) => {
      const to = slot.getBoundingClientRect()
      if (reducedMotion() || (to.left === from.left && to.top === from.top)) return
      slot.animate([
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` },
        { transform: "none" },
      ], { duration: 390, easing: "cubic-bezier(.18,.8,.25,1)" })
    })
    previous.current.clear()
  }, [order])

  function swap(from: number, to: number) {
    if (!order[to] || from === to) return
    const next = [...order]
    next[from] = order[to]
    next[to] = order[from]
    arrange(next, `Moved ${order[from].caption} to position ${to + 1}.`)
  }

  function shuffle() {
    const next = [...order]
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const temp = next[i]
      next[i] = next[j]
      next[j] = temp
    }
    // Even a shuffle that draws the current order should visibly change the board.
    if (next.every((item, index) => item === order[index])) next.reverse()
    arrange(next, "Photos shuffled.")
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return
    const slot = event.currentTarget.parentElement!
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, slot, target: null }
    moved.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current
    if (!active || event.pointerId !== active.pointer) return
    const dx = event.clientX - active.x
    const dy = event.clientY - active.y
    if (!moved.current && Math.hypot(dx, dy) < 7) return
    moved.current = true
    active.slot.dataset.dragging = "true"
    active.slot.style.transform = `translate(${dx}px, ${dy}px)`
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("li")
    active.target?.removeAttribute("data-drop")
    active.target = target?.parentElement === grid.current ? target : null
    if (active.target) active.target.dataset.drop = "true"
  }

  function finishDrag(event: PointerEvent<HTMLButtonElement>, drop: boolean) {
    const active = drag.current
    if (!active || event.pointerId !== active.pointer) return
    drag.current = null
    if (drop && active.target) {
      const slots = Array.from(grid.current!.children)
      swap(slots.indexOf(active.slot), slots.indexOf(active.target))
    }
    active.target?.removeAttribute("data-drop")
    active.slot.removeAttribute("data-dragging")
    active.slot.style.transform = ""
  }

  function keySwap(event: KeyboardEvent, index: number) {
    if (!event.altKey || !event.key.startsWith("Arrow")) return
    const columns = getComputedStyle(grid.current!).gridTemplateColumns.split(" ").length
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }
    event.preventDefault()
    swap(index, index + steps[event.key])
  }

  return (
    <section id="achievements" aria-labelledby="scrapbook-title" className="min-w-0 scroll-mt-24 md:col-span-2 lg:mb-8">
      <div className={styles.board}>
        <div className={styles.header}>
          <h2 id="scrapbook-title">Life lately
            <svg aria-hidden="true" viewBox="0 0 165 18" preserveAspectRatio="none"><path d="M4 12C51 0 94 4 161 7M14 15Q84 6 139 11" /></svg>
          </h2>
          {dirty && (
            <button
              type="button"
              onClick={() => {
                shuffleButton.current?.focus({ preventScroll: true })
                arrange(memories, "Original order restored.")
              }}
              aria-label="Reset scrapbook"
            >
              <RotateCcw size={15} /> <span>Reset</span>
            </button>
          )}
          <button type="button" ref={shuffleButton} onClick={shuffle} aria-label="Shuffle photos">
            <Shuffle size={15} /> <span>Shuffle</span>
          </button>
        </div>
        <p className="sr-only" id="photo-help">Open a photo to read its story. Drag the tape or use Alt and the arrow keys to swap photos.</p>
        <ul ref={grid} className={styles.prints}>
          {order.map((memory, index) => (
            <li key={memory.photo}>
              <button
                type="button"
                id={memory.photo === "youtube" ? "latest-video" : undefined}
                className={styles.print}
                aria-label={`Open ${memory.title}`}
                aria-describedby="photo-help"
                aria-haspopup="dialog"
                onClick={event => {
                  if (moved.current && event.detail !== 0) return
                  event.currentTarget.focus({ preventScroll: true })
                  setOpened(index)
                }}
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={event => finishDrag(event, true)}
                onPointerCancel={event => finishDrag(event, false)}
                onLostPointerCapture={event => finishDrag(event, false)}
                onKeyDown={event => keySwap(event, index)}
              >
                <span className={styles.tape}><GripHorizontal size={17} /></span>
                <Photo memory={memory} />
                <span className={styles.caption}><Caption memory={memory} /></span>
                <span className={styles.date}>{memory.date}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.hint}>Open a photo for the story. Drag the tape to swap photos.</p>
        <div className="sr-only" role="status">{announcement}</div>
        {opened !== null && (
          <OpenPrint grid={grid} order={order} initial={opened} onClose={() => setOpened(null)} />
        )}
      </div>
    </section>
  )
}
