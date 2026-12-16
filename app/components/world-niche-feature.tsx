import { Github, Globe2Icon } from "lucide-react"
import Image from "next/image"
import WorldNichePreview from "./world-niche-preview"
import { ProjectWindowBar } from "./project-window"
import styles from "./world-niche-feature.module.css"

export default function WorldNicheFeature() {
  return (
    <section className={styles.feature} aria-labelledby="world-niche-title">
      <ProjectWindowBar label="worldniche.app" />
      <div className={styles.content}>
        <p className={styles.eyebrow}>
          <span aria-hidden="true" />
          Latest Work
        </p>
        <div className={styles.brand}>
          <span className={styles.logo} aria-hidden="true" />
          <h2 id="world-niche-title" className={styles.title}>World Niche</h2>
        </div>
        <p className={styles.tagline}>A stamp for every country.</p>
        <p className={styles.description}>
          I built World Niche for iPhone. Map the places you’ve been in your
          Passport and keep the photos and stories from each trip in your Journal.
        </p>
        <div className={styles.meta}>
          <Globe2Icon size={15} aria-hidden="true" />
          <span>World Niche 2.0 preview</span>
        </div>
        <div className={styles.actions}>
          <a
            className={styles.link}
            href="https://worldniche.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            WorldNiche.app
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            className={`${styles.link} ${styles.repository}`}
            href="https://github.com/RedaB2/WorldNiche"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="World Niche repository on GitHub (opens in a new tab)"
            title="World Niche on GitHub"
          >
            <Github size={18} aria-hidden="true" />
          </a>
          <a
            className={styles.appStore}
            href="https://apps.apple.com/app/id6824807927"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Image
              src="/world-niche/download-on-the-app-store.svg"
              width={120}
              height={40}
              alt="Download on the App Store"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <WorldNichePreview />
    </section>
  )
}
