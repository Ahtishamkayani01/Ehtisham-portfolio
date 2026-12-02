"use client"

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion"
import Image from "next/image"
import { useId, useRef, type PointerEvent } from "react"
import { ArrowUpRight, Github, Lock } from "lucide-react"
import { featured, more, personal, type CaseStudy } from "@/lib/projects"

const ease = [0.22, 1, 0.36, 1] as const

const sentence = (t: string) => (/[.!?]$/.test(t) ? t : `${t}.`)

/**
 * Screenshot as a physical slab: it tips back as it scrolls in, flattens in the
 * middle of the viewport, and leans toward the cursor on hover. The phone (if any)
 * floats on its own plane in front of it.
 */
function Slab({ project, priority = false, dark = false }: { project: CaseStudy; priority?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const scrollTilt = useTransform(scrollYProgress, [0, 0.45, 1], reduce ? [0, 0, 0] : [24, 0, -10])

  const hx = useMotionValue(0)
  const hy = useMotionValue(0)
  const spring = { stiffness: 140, damping: 18, mass: 0.6 }
  const rx = useSpring(useTransform(() => scrollTilt.get() + hy.get() * -7), spring)
  const ry = useSpring(useTransform(() => hx.get() * 9), spring)
  const glareX = useTransform(hx, [-0.5, 0.5], ["20%", "80%"])
  const glareY = useTransform(hy, [-0.5, 0.5], ["15%", "85%"])
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(60% 60% at ${x} ${y}, rgba(255,255,255,0.45), transparent 70%)`,
  )

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return
    const r = e.currentTarget.getBoundingClientRect()
    hx.set((e.clientX - r.left) / r.width - 0.5)
    hy.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => {
    hx.set(0)
    hy.set(0)
  }

  return (
    <div ref={ref} className="relative [perspective:1600px]" onPointerMove={onMove} onPointerLeave={reset}>
      <motion.div
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="relative will-change-transform"
      >
        {/* slab thickness: a darker layer pushed back in Z */}
        <div
          aria-hidden
          className="absolute inset-0 rounded-[10px] bg-ink/80"
          style={{ transform: "translateZ(-14px)" }}
        />
        <div
          aria-hidden
          className="absolute inset-x-6 -bottom-6 h-10 rounded-full bg-ink/30 blur-2xl"
          style={{ transform: "translateZ(-40px)" }}
        />
        <div className={`relative overflow-hidden rounded-[10px] bg-paper-2 ring-1 ${dark ? "ring-white/15" : "ring-ink/10"}`}>
          <BrowserBar project={project} />
          <div className="relative aspect-[16/10]">
            <Image
              src={project.image}
              alt={`${project.title} screenshot`}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover object-top"
            />
          </div>
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 mix-blend-soft-light"
            style={{ background: glare }}
          />
        </div>

        {project.phoneImage ? (
          <div
            className="absolute -bottom-8 right-4 md:right-6 w-[24%] min-w-[110px] max-w-[200px]"
            style={{ transform: "translateZ(70px)" }}
          >
            <div className="rounded-[1.6rem] border-[5px] border-ink bg-ink shadow-[0_30px_50px_-20px_rgba(13,16,32,0.7)] overflow-hidden">
              <div className="relative aspect-[390/844]">
                <Image src={project.phoneImage} alt={`${project.title} customer app`} fill sizes="200px" className="object-cover object-top" />
              </div>
            </div>
          </div>
        ) : null}
      </motion.div>
    </div>
  )
}

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "")

/** Thin browser chrome so every screenshot reads as a shipped product. */
function BrowserBar({ project }: { project: CaseStudy }) {
  return (
    <div className="flex items-center gap-3 border-b border-ink/10 bg-paper px-3 py-2">
      <span aria-hidden className="flex gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
      </span>
      <span className="mx-auto flex min-w-0 max-w-[70%] items-center gap-1.5 truncate rounded-md bg-paper-2 px-3 py-0.5 font-mono text-[11px] text-stone">
        {project.url ? null : <Lock className="h-3 w-3 shrink-0" aria-hidden />}
        <span className="truncate">{project.url ? host(project.url) : (project.frameLabel ?? `${project.title} · private build`)}</span>
      </span>
      <span aria-hidden className="w-[42px]" />
    </div>
  )
}

/** Dark pill with a lock, so "there's no link" reads as deliberate, not missing. */
function PrivateBadge({ project }: { project: CaseStudy }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-paper ring-1 ring-white/10">
      <Lock className="h-3.5 w-3.5 text-pop" aria-hidden />
      {project.nda ? "Private, under NDA" : "Not public"}
    </span>
  )
}

function StackChips({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
      {items.map((s) => (
        <li key={s} className={`chip-key ${dark ? "chip-key-dark" : ""}`}>
          {s}
        </li>
      ))}
    </ul>
  )
}

function Points({ items, dark = false, small = false }: { items: string[]; dark?: boolean; small?: boolean }) {
  return (
    <ul className={`space-y-2.5 leading-relaxed ${small ? "text-sm" : "text-[0.98rem]"} ${dark ? "text-white/75" : "text-ink-2"}`}>
      {items.map((point) => (
        <li key={point} className="grid grid-cols-[1.1rem_1fr]">
          <span aria-hidden className={`mt-[0.6em] h-1.5 w-1.5 rounded-[2px] ${dark ? "bg-pop" : "bg-signal"}`} />
          <span>{point}</span>
        </li>
      ))}
    </ul>
  )
}

function ProjectLinks({ project }: { project: CaseStudy }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {project.url ? (
          <a href={project.url} target="_blank" rel="noopener noreferrer" className="inline-flex keycap keycap-signal keycap-sm text-sm font-semibold">
            Visit site <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : (
          <PrivateBadge project={project} />
        )}
        {project.publicSite ? (
          <a href={project.publicSite.url} target="_blank" rel="noopener noreferrer" className="inline-flex keycap keycap-sm text-sm font-semibold">
            {project.publicSite.label} <ArrowUpRight className="h-4 w-4" />
          </a>
        ) : null}
        {project.github ? (
          <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex keycap keycap-sm text-sm font-semibold">
            <Github className="h-4 w-4" /> Source
          </a>
        ) : null}
      </div>
      {!project.url ? (
        <p className="text-xs text-stone">
          {project.privateNote ?? (project.nda ? "Client work under NDA, so there's no public link." : "Not publicly available, so there's no link.")}
        </p>
      ) : null}
    </div>
  )
}

/** The screenshot on its desk mat. */
function Mat({ project, priority, tone = "bg-paper-2", dark = false }: { project: CaseStudy; priority?: boolean; tone?: string; dark?: boolean }) {
  return (
    <div className={`rounded-2xl ${tone} p-4 sm:p-6 md:p-8 ${project.phoneImage ? "pb-12 sm:pb-14 md:pb-16" : ""}`}>
      <Slab project={project} priority={priority} dark={dark} />
    </div>
  )
}

function Feature({ project, index, priority }: { project: CaseStudy; index: number; priority?: boolean }) {
  const flip = index % 2 === 1
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease }}
      className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 gap-8 lg:gap-14 items-start"
    >
      {/* Top-10 style: a huge rank standing beside the screenshot, which overlaps its inner edge */}
      <div
        className={`relative min-w-0 lg:col-span-7 lg:sticky lg:top-28 ${
          flip ? "lg:order-2 pr-[clamp(5rem,12vw,11rem)]" : "pl-[clamp(5rem,12vw,11rem)]"
        }`}
      >
        <span className={`pointer-events-none absolute bottom-0 select-none ${flip ? "right-0" : "left-0"}`}>
          <RankBadge rank={index + 1} single className="h-[clamp(9rem,19vw,18rem)]" />
        </span>
        <div className="relative z-10">
          <Mat project={project} priority={priority} />
        </div>
      </div>
      <div className="min-w-0 lg:col-span-5 lg:pt-4">
        <p className="text-sm font-medium text-signal">{project.meta.value}</p>
        <h3 className="mt-2 font-display text-[clamp(2.4rem,4.6vw,4rem)] leading-[0.95] tracking-[-0.02em] text-ink">{project.title}</h3>
        <p className="mt-4 text-lg leading-snug text-ink">{sentence(project.tagline)}</p>
        <div className="mt-6">
          <Points items={project.overview} />
        </div>
        <div className="mt-6">
          <StackChips items={project.stack} />
        </div>
        <div className="mt-8">
          <ProjectLinks project={project} />
        </div>
      </div>
    </motion.article>
  )
}

/**
 * Two-digit rank in the same colours as the big 1–6 ranks: cobalt-to-navy face,
 * white rim, and a hatched shadow offset behind.
 */
function RankBadge({
  rank,
  single = false,
  className = "h-[clamp(4.75rem,7.6vw,7rem)]",
}: {
  rank: number
  /** One big digit (featured rows) instead of the two-digit card badge */
  single?: boolean
  className?: string
}) {
  const id = useId().replace(/:/g, "")
  const label = single ? String(rank) : String(rank).padStart(2, "0")
  return (
    <svg viewBox={`0 0 ${single ? 96 : 168} 104`} className={`${className} w-auto overflow-visible`} aria-hidden>
      <defs>
        {/* Same face as the big 1–6 ranks: light cobalt → cobalt → deep navy */}
        <linearGradient id={`${id}-face`} x1="0.2" y1="0" x2="0.45" y2="1">
          <stop offset="0" stopColor="#5b72ff" />
          <stop offset="0.38" stopColor="var(--signal)" />
          <stop offset="1" stopColor="#101645" />
        </linearGradient>
        <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2" height="6" fill="var(--ink)" fillOpacity="0.55" />
        </pattern>
      </defs>
      <g className="num-svg" fontSize="122">
        <text x="9" y="98" fill={`url(#${id}-hatch)`} stroke="var(--ink)" strokeWidth="2">
          {label}
        </text>
        <text x="2" y="92" fill={`url(#${id}-face)`} stroke="var(--paper)" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke fill">
          {label}
        </text>
      </g>
    </svg>
  )
}

function Compact({ project, index, rank }: { project: CaseStudy; index: number; rank: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease, delay: index * 0.08 }}
      className="flex min-w-0 flex-col"
    >
      {/* Rank sits on the card's top-left corner, half above it, like a top-10 row */}
      <div className="relative pt-[clamp(2.25rem,3.6vw,3.25rem)]">
        <div className="relative">
          <Mat project={project} />
        </div>
        <span className="pointer-events-none absolute left-3 top-0 z-20 select-none sm:left-4">
          <RankBadge rank={rank} />
        </span>
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h4 className="font-display text-3xl leading-none tracking-[-0.02em] text-ink">{project.title}</h4>
        <span className="shrink-0 text-sm font-medium text-signal">{project.meta.value}</span>
      </div>
      <p className="mt-2 text-ink">{sentence(project.tagline)}</p>
      <div className="mt-4">
        <Points items={project.overview} small />
      </div>
      <div className="mt-5">
        <StackChips items={project.stack} />
      </div>
      <div className="mt-auto pt-6">
        <ProjectLinks project={project} />
      </div>
    </motion.article>
  )
}

const LAYERS = [
  { key: "client", label: "Client" },
  { key: "server", label: "Server" },
  { key: "data", label: "Data" },
] as const

/** Client → Server → Data, drawn as one route with a stop per layer. */
function StackRoute({ layers }: { layers: NonNullable<CaseStudy["layers"]> }) {
  return (
    <ol className="relative rounded-xl border border-white/12 bg-white/[0.04] p-4 sm:p-5">
      <span aria-hidden className="absolute left-[1.55rem] sm:left-[1.8rem] top-8 bottom-8 w-px bg-pop/50" />
      {LAYERS.map((l) => (
        <li key={l.key} className="relative grid grid-cols-[1.25rem_4.25rem_minmax(0,1fr)] items-start gap-x-3 py-2">
          <span aria-hidden className="relative z-10 mt-1.5 h-3 w-3 rounded-full border-2 border-pop bg-ink" />
          <span className="pt-0.5 text-sm font-semibold text-white">{l.label}</span>
          <ul className="flex flex-wrap gap-1.5">
            {layers[l.key].map((s) => (
              <li key={s} className="chip-key chip-key-dark">
                {s}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

function SideProject({ project, index }: { project: CaseStudy; index: number }) {
  const flip = index % 2 === 1
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease }}
      className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-12 gap-8 lg:gap-14 items-start"
    >
      <div className={`min-w-0 lg:col-span-7 lg:sticky lg:top-28 ${flip ? "lg:order-2" : ""}`}>
        <Mat project={project} tone="bg-white/[0.06] ring-1 ring-white/10" dark />
      </div>
      <div className="min-w-0 lg:col-span-5 lg:pt-4">
        <p className="text-sm font-medium text-pop">{project.meta.label === "Built at" ? `Built at ${project.meta.value}` : `Personal · ${project.meta.value}`}</p>
        <h3 className="mt-2 font-display text-[clamp(2.2rem,4.2vw,3.6rem)] leading-[0.95] tracking-[-0.02em] text-white">{project.title}</h3>
        <p className="mt-4 text-lg leading-snug text-white/90">{sentence(project.tagline)}</p>
        <div className="mt-6">
          {project.layers ? <StackRoute layers={project.layers} /> : <StackChips items={project.stack} dark />}
        </div>
        <div className="mt-6">
          <Points items={project.overview} dark small />
        </div>
        <div className="mt-8">
          <ProjectLinks project={project} />
        </div>
      </div>
    </motion.article>
  )
}

export function Projects() {
  return (
    <>
      <section id="work" className="px-5 md:px-10 pt-8 pb-16 md:pt-20 md:pb-28">
        <div className="mx-auto max-w-[90rem]">
          <div className="grid md:grid-cols-12 gap-4 md:gap-6 mb-10 md:mb-16">
            <h2 className="md:col-span-7 font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.02em] text-ink">
              Selected <em className="text-signal">work</em>
            </h2>
            <p className="md:col-span-4 md:col-start-9 self-end text-ink-2 leading-relaxed">
              Client projects, mostly from my time at Alpha Squad. On each one I owned the frontend, so that&apos;s what
              the notes below are about.
            </p>
          </div>

          <div className="space-y-20 md:space-y-28">
            {featured.map((p, i) => (
              <Feature key={p.title} project={p} index={i} priority={i === 0} />
            ))}
          </div>

          <div className="mt-20 md:mt-32">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-5 mb-10">
              <h3 className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-none tracking-[-0.02em] text-ink">Also shipped</h3>
              <p className="text-sm text-stone">Smaller builds, same care</p>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
              {more.map((p, i) => (
                <Compact key={p.title} project={p} index={i} rank={featured.length + i + 1} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="side" className="bg-ink text-white px-5 md:px-10 py-16 md:py-28">
        <div className="mx-auto max-w-[90rem]">
          <div className="grid md:grid-cols-12 gap-4 md:gap-6 mb-12 md:mb-20">
            <h2 className="md:col-span-7 font-display text-[clamp(3rem,7vw,6.5rem)] leading-[0.9] tracking-[-0.02em]">
              Full-stack <em className="text-pop">builds</em>
            </h2>
            <p className="md:col-span-4 md:col-start-9 self-end text-white/75 leading-relaxed">
              Apps I build end to end at Duseca and on my own, from the React screen down to the Express API, the
              database and the deploy.
            </p>
          </div>
          <div className="space-y-20 md:space-y-28">
            {personal.map((p, i) => (
              <SideProject key={p.title} project={p} index={i} />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
