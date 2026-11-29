'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useDeviceProfile } from '@/lib/hooks/useDeviceProfile'
import { ResinDisc } from '@/components/visuals/ResinDisc'
import { PigmentCanvas } from '@/components/visuals/PigmentCanvas'
import { SuspendedWorld } from './SuspendedWorld'
import { CoreCollections } from './CoreCollections'
import { DiveStatic } from './DiveStatic'

const stages = ['Surface', 'Breach', 'Pigment', 'Suspended', 'Core', 'Emerge']
const stageStarts = [0, 0.9, 2.7, 3.9, 5.6, 7.1]
const pigmentStage = 2
const letters = ['a', 'm', 'u', 'r', 'e']

function stageAt(time: number) {
  let stage = 0
  for (let index = 1; index < stageStarts.length; index += 1) {
    if (time >= stageStarts[index]) stage = index
  }
  return stage
}

function DiveAnimated({ lowPower }: { lowPower: boolean }) {
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const surfaceRef = useRef<HTMLDivElement>(null)
  const discRef = useRef<HTMLDivElement>(null)
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const breachRef = useRef<HTMLDivElement>(null)
  const maskRef = useRef<HTMLDivElement>(null)
  const rippleRef = useRef<HTMLDivElement>(null)
  const pigmentRef = useRef<HTMLDivElement>(null)
  const suspendedRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)
  const emergeShapeRef = useRef<HTMLDivElement>(null)
  const emergeTextRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const activeRef = useRef(0)

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger)

    const context = gsap.context(() => {
      gsap.set([breachRef.current, pigmentRef.current, suspendedRef.current, coreRef.current], {
        autoAlpha: 0,
      })
      gsap.set(maskRef.current, { scale: 0.05, transformOrigin: '50% 50%' })
      gsap.set(emergeShapeRef.current, { autoAlpha: 0, scale: 0.2 })
      gsap.set(emergeTextRef.current, { autoAlpha: 0 })

      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: rootRef.current,
          start: 'top top',
          end: () => `+=${window.innerWidth < 768 ? 420 : 640}%`,
          scrub: lowPower ? 0.55 : 0.75,
          pin: stageRef.current,
          pinType: 'transform',
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const duration = self.animation?.duration() ?? stageStarts[stageStarts.length - 1] + 1.5
            const next = stageAt(self.progress * duration)
            if (next === activeRef.current) return
            activeRef.current = next
            setActive(next)
          },
        },
      })

      const headlineLetters = headlineRef.current?.querySelectorAll('.dive-letter') ?? []

      timeline
        .addLabel('surface', 0)
        .to(discRef.current, { scale: 1.12, rotate: 3, duration: 0.7 }, 'surface')
        .to(headlineRef.current, { scale: 1.02, transformOrigin: '50% 50%', duration: 0.7 }, 'surface')

        .addLabel('breach', 0.9)
        .fromTo(breachRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 'breach')
        .to(discRef.current, { scale: 9, opacity: 0.1, duration: 1.6, ease: 'power2.inOut' }, 'breach')
        .to(
          headlineLetters,
          {
            x: (index: number) => (index - 2) * 140,
            y: (index: number) => -120 - index * 24,
            rotation: (index: number) => (index - 2) * 18,
            autoAlpha: 0,
            stagger: 0.05,
            duration: 1,
            ease: 'power2.in',
          },
          'breach+=0.1',
        )
        .to(maskRef.current, { scale: 1, duration: 1.3, ease: 'power2.inOut' }, 'breach+=0.2')
        .to(rippleRef.current, { scale: 3.4, autoAlpha: 0, duration: 1.3, ease: 'power2.out' }, 'breach+=0.2')

        .addLabel('pigment', 2.7)
        .to(surfaceRef.current, { autoAlpha: 0, duration: 0.5 }, 'pigment')
        .to(breachRef.current, { autoAlpha: 0, duration: 0.5 }, 'pigment')
        .fromTo(pigmentRef.current, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 'pigment')

        .addLabel('suspended', 3.9)
        .to(pigmentRef.current, { opacity: 0.32, scale: 1.16, duration: 1.8 }, 'suspended')
        .fromTo(suspendedRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.7 }, 'suspended')
        .to('.suspended-far', { yPercent: -18, xPercent: -6, duration: 2.2 }, 'suspended')
        .to('.suspended-mid', { yPercent: -42, xPercent: 9, duration: 2.2 }, 'suspended')
        .to('.suspended-near', { yPercent: -78, xPercent: -14, scale: 1.2, duration: 2.2 }, 'suspended')
        .fromTo('.dive-story', { autoAlpha: 0, y: 55 }, { autoAlpha: 1, y: 0, stagger: 0.5, duration: 0.6 }, 'suspended+=0.35')

        .addLabel('core', 5.6)
        .to('.dive-story', { autoAlpha: 0, y: -35, stagger: 0.4, duration: 0.45 }, 'core-=0.2')
        .to(suspendedRef.current, { autoAlpha: 0, duration: 0.6 }, 'core')
        .fromTo(coreRef.current, { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 1, duration: 0.9 }, 'core')
        .fromTo('.core-shape', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.5 }, 'core+=0.2')

        .addLabel('emerge', 7.1)
        .to('.core-shape', { scale: 1.14, autoAlpha: 0, stagger: 0.04, duration: 0.5 }, 'emerge')
        .to(emergeShapeRef.current, { autoAlpha: 1, scale: 6, duration: 1.4, ease: 'power3.in' }, 'emerge+=0.1')
        .to(emergeTextRef.current, { autoAlpha: 1, duration: 0.45 }, 'emerge+=1.1')
    }, rootRef)

    return () => context.revert()
  }, [lowPower])

  useEffect(() => {
    const playEntrance = () => {
      const letters = headlineRef.current?.querySelectorAll('.dive-letter') ?? []
      gsap.fromTo(
        discRef.current,
        { scale: 1.015, autoAlpha: 0.96 },
        { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'power2.out', overwrite: 'auto' },
      )
      gsap.fromTo(
        letters,
        { y: 6, autoAlpha: 0.92 },
        { y: 0, autoAlpha: 1, stagger: 0.03, duration: 0.5, ease: 'power2.out', overwrite: 'auto' },
      )
    }

    window.addEventListener('amure:loader-complete', playEntrance)
    return () => window.removeEventListener('amure:loader-complete', playEntrance)
  }, [])

  return (
    <section ref={rootRef} className="relative" aria-label="Dive into the resin">
      <div ref={stageRef} className="relative h-[100svh] overflow-hidden bg-paper">
        <div ref={surfaceRef} className="absolute inset-0 grid place-items-center">
          <p className="absolute left-5 top-24 text-[10px] uppercase tracking-[0.2em] text-ink/55 md:left-10 md:top-32 md:text-xs md:tracking-[0.28em]">
            An introduction in six movements
          </p>
          <div ref={discRef} className="relative w-[min(76vw,620px)]">
            <ResinDisc interactive lowPower={lowPower} className="w-full shadow-resin" />
            <h1
              ref={headlineRef}
              className="display pointer-events-none absolute inset-0 flex items-center justify-center text-[clamp(4.5rem,17vw,12rem)] lowercase"
              aria-label="amure"
            >
              {letters.map((letter, index) => (
                <span key={index} className="dive-letter inline-block" aria-hidden="true">
                  {letter}
                </span>
              ))}
            </h1>
          </div>
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.18em] text-ink/50 md:bottom-8 md:text-xs md:tracking-[0.22em]">
            Scroll to descend
          </p>
        </div>

        <div ref={breachRef} className="absolute inset-0">
          <div ref={rippleRef} className="absolute inset-0 grid place-items-center" aria-hidden="true">
            <svg viewBox="0 0 1000 1000" className="h-[140vmin] w-[140vmin]" fill="none">
              {Array.from({ length: lowPower ? 6 : 12 }, (_, index) => (
                <circle
                  key={index}
                  cx="500"
                  cy="500"
                  r={80 + index * 38}
                  stroke={index % 2 === 0 ? '#A9735C' : '#FFF6DF'}
                  strokeOpacity={0.32 - index * 0.018}
                  strokeWidth={index % 3 === 0 ? 3 : 1}
                />
              ))}
            </svg>
          </div>
          <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden" aria-hidden="true">
            <div
              ref={maskRef}
              className="h-[220vmax] w-[220vmax] rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(251,246,234,0) 34%, rgba(251,246,234,0.82) 68%, rgba(31,26,20,0.18) 100%)',
              }}
            />
          </div>
        </div>

        <div ref={pigmentRef} className="absolute inset-0">
          <PigmentCanvas lowPower={lowPower} staticMode={false} running={active === pigmentStage} />
          <div className="absolute inset-0 grid place-items-center">
            <p className="bg-ink/85 px-6 py-4 text-center display text-3xl text-paper md:text-6xl">
              Pigment remembers every movement.
            </p>
          </div>
        </div>

        <div ref={suspendedRef} className="absolute inset-0">
          <SuspendedWorld lowPower={lowPower} />
        </div>

        <div ref={coreRef} className="absolute inset-0 bg-paper/70">
          <CoreCollections />
        </div>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div ref={emergeShapeRef} className="h-[42vmin] w-[42vmin] rounded-[46%_54%_62%_38%/48%_42%_58%_52%] bg-paper shadow-resin" />
        </div>
        <div ref={emergeTextRef} className="pointer-events-none absolute inset-0 grid place-items-center bg-paper/95">
          <div className="px-6 text-center">
            <p className="text-xs uppercase tracking-[0.28em] text-ink/55">You made it through</p>
            <p className="display mt-5 text-5xl md:text-8xl">Into the light.</p>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-14 left-5 z-[125] flex items-center gap-1.5 lg:hidden" aria-hidden="true">
        {stages.map((stage, index) => (
          <span
            key={stage}
            className={`h-1 transition-all duration-300 ${
              active === index ? 'w-5 bg-brooklyn' : 'w-1.5 bg-ink/25'
            }`}
          />
        ))}
        <span className="ml-2 text-[10px] tabular-nums tracking-[0.14em] text-ink/45">
          {String(active + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}
        </span>
      </div>

      <div className="pointer-events-none fixed left-5 top-1/2 z-[125] hidden -translate-y-1/2 flex-col gap-3 lg:flex" aria-hidden="true">
        {stages.map((stage, index) => (
          <span
            key={stage}
            className={`text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${
              active === index ? 'translate-x-2 text-brooklyn' : 'text-ink/35'
            }`}
          >
            {stage}
          </span>
        ))}
      </div>
    </section>
  )
}

export function DiveScene() {
  const profile = useDeviceProfile()

  if (!profile.ready || profile.staticMode || profile.isMobile) return <DiveStatic />

  return <DiveAnimated lowPower={profile.lowPower} />
}
