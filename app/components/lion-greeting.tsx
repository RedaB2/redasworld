"use client"

import { PawPrint } from "lucide-react"
import { useState } from "react"
import styles from "./lion-greeting.module.css"

export default function LionGreeting() {
  const [greeting, setGreeting] = useState(0)

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="Say hello to the lion"
        onClick={() => setGreeting(count => count + 1)}
        className="grid h-9 w-9 select-none place-items-center rounded-full bg-white text-xl shadow-sm after:absolute after:-inset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 lg:h-10 lg:w-10 lg:bg-transparent lg:text-2xl lg:shadow-none"
      >
        <span key={greeting} aria-hidden="true" className={greeting ? styles.shake : undefined}>🦁</span>
      </button>
      <div role="status">
        {greeting > 0 && (
          <span
            key={greeting}
            className={styles.bubble}
            onAnimationEnd={event => {
              if (event.target === event.currentTarget) setGreeting(0)
            }}
          >
            Hellooo!
            <PawPrint aria-hidden="true" className={styles.paw} size={16} fill="currentColor" />
          </span>
        )}
      </div>
    </div>
  )
}
