import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface FloatingImageProps {
  src: string
  alt: string
  className: string
}

export interface FloatingFoodHeroProps {
  title: string
  description: string
  images: FloatingImageProps[]
  className?: string
  /** Contenu sous le sous-titre (badge, boutons, etc.) */
  footer?: ReactNode
}

const Swirls = () => (
  <>
    <svg
      className="absolute top-0 left-0 -translate-x-1/3 -translate-y-1/3 text-pink-100 dark:text-pink-900/25"
      width="600"
      height="600"
      viewBox="0 0 600 600"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M515.266 181.33C377.943 51.564 128.537 136.256 50.8123 293.565C-26.9127 450.874 125.728 600 125.728 600"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
    <svg
      className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 text-pink-100 dark:text-pink-900/25"
      width="700"
      height="700"
      viewBox="0 0 700 700"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M26.8838 528.274C193.934 689.816 480.051 637.218 594.397 451.983C708.742 266.748 543.953 2.22235 543.953 2.22235"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  </>
)

export function FloatingFoodHero({ title, description, images, className, footer }: FloatingFoodHeroProps) {
  return (
    <section
      className={cn(
        'relative flex min-h-[70vh] w-full items-center justify-center overflow-hidden bg-background py-16 sm:min-h-[75vh] sm:py-20 md:py-28 lg:min-h-[85vh]',
        className
      )}
      aria-labelledby="landing-hero-title"
    >
      <div className="absolute inset-0 z-0">
        <Swirls />
      </div>

      {/* Chaleur & profondeur (sous les photos) */}
      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        aria-hidden="true"
      >
        <div className="absolute -left-1/4 top-0 h-[min(70vh,600px)] w-[min(90vw,700px)] rounded-full bg-primary/[0.07] blur-[100px]" />
        <div className="absolute -right-1/4 bottom-0 h-[min(60vh,500px)] w-[min(85vw,600px)] rounded-full bg-rose-200/40 blur-[90px] dark:bg-rose-900/20" />
        <div className="absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-amber-200/25 blur-[80px] dark:bg-amber-900/15" />
        <div
          className="absolute inset-0 opacity-[0.35] dark:opacity-[0.2]"
          style={{
            backgroundImage: `radial-gradient(circle at center, hsl(var(--foreground) / 0.04) 0.5px, transparent 0.5px)`,
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 select-none" aria-hidden="true">
        {images.map((image, index) => (
          <img
            key={index}
            src={image.src}
            alt=""
            className={cn('absolute object-contain', image.className)}
            style={{ animationDelay: `${index * 280}ms` }}
            decoding="async"
            loading="eager"
          />
        ))}
      </div>

      {/* Lisibilité du centre + fondu bas */}
      <div
        className="pointer-events-none absolute inset-0 z-[15] bg-gradient-to-b from-background/40 via-transparent via-60% to-background/90 dark:from-background/30 dark:to-background/95"
        aria-hidden="true"
      />

      <div className="relative z-20 container mx-auto max-w-3xl px-4 text-center sm:px-6">
        <div className="relative mx-auto inline-block max-w-full">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120%] w-[min(100%,520px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.06] blur-3xl dark:bg-primary/10"
            aria-hidden="true"
          />
          <h1
            id="landing-hero-title"
            className="relative mx-auto max-w-[16ch] text-balance text-4xl font-extrabold tracking-tight text-primary sm:max-w-none sm:text-5xl md:text-6xl md:leading-[1.08] lg:text-7xl"
          >
            {title}
          </h1>
        </div>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:mt-7 sm:text-lg sm:leading-8">
          {description}
        </p>
        {footer ? <div className="mt-10 flex flex-col items-center gap-8 sm:mt-14">{footer}</div> : null}
      </div>
    </section>
  )
}
