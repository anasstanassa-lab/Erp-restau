import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  MapPin,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from 'lucide-react'
import { Button, FloatingFoodHero, type FloatingImageProps } from '@/components/ui'

const landingHeroImages: FloatingImageProps[] = [
  {
    src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=85&fit=crop',
    alt: 'Double cheeseburger sur planche en bois',
    className:
      'left-0 top-[14%] w-[42vw] max-w-[200px] animate-float rounded-2xl shadow-2xl ring-1 ring-black/5 sm:left-2 sm:top-[18%] sm:max-w-[240px] md:left-4 md:top-1/2 md:max-w-[min(280px,28vw)] md:-translate-y-[48%] lg:left-6 lg:max-w-[min(340px,32vw)] xl:max-w-[380px]',
  },
  {
    src: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700&q=85&fit=crop',
    alt: 'Panier vapeur bambou et raviolis',
    className:
      'right-0 top-8 w-[34vw] max-w-[140px] animate-float rounded-2xl shadow-xl ring-1 ring-black/5 sm:right-4 sm:top-12 sm:max-w-[180px] md:right-8 md:top-14 md:max-w-[220px] lg:max-w-[260px]',
  },
  {
    src: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=85&fit=crop',
    alt: 'Pizza garnie tomates cerises et herbes',
    className:
      'right-2 bottom-[12%] w-[38vw] max-w-[160px] animate-float rounded-2xl shadow-xl ring-1 ring-black/5 sm:right-6 sm:bottom-[14%] sm:max-w-[200px] md:right-10 md:bottom-[16%] md:max-w-[260px] lg:max-w-[300px]',
  },
  {
    src: 'https://images.unsplash.com/photo-1618375531912-86785078bf4a?w=400&q=85&fit=crop',
    alt: 'Feuilles de basilic frais',
    className:
      'left-[6%] top-[22%] hidden w-10 animate-float opacity-90 drop-shadow-md md:left-[10%] md:top-[26%] md:block md:w-12 lg:left-[14%] lg:w-14',
  },
  {
    src: 'https://images.unsplash.com/photo-1546470427-e26264980680?w=400&q=85&fit=crop',
    alt: 'Tranche de tomate',
    className:
      'right-[12%] top-[36%] hidden w-9 animate-float opacity-95 drop-shadow-md lg:right-[16%] lg:top-[40%] lg:block lg:w-11',
  },
  {
    src: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=85&fit=crop',
    alt: 'Tomates cerises sur la grappe',
    className:
      'bottom-[16%] left-[4%] hidden w-16 animate-float rounded-xl shadow-lg ring-1 ring-black/5 sm:bottom-[18%] sm:left-6 sm:block sm:w-20 md:w-24 lg:bottom-[20%] lg:w-28',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

const trustItemVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

function LandingPage() {
  const reduce = useReducedMotion()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="absolute inset-x-0 top-0 z-30 border-b border-border/50 bg-background/80 px-4 py-3 shadow-sm shadow-black/[0.03] backdrop-blur-xl sm:px-6 sm:py-3.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Link
            to="/"
            className="group flex items-center gap-2.5 rounded-xl outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Restaurant — Accueil"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-amber-500 text-primary-foreground shadow-lg shadow-primary/25 transition-transform duration-300 group-hover:scale-[1.03] group-hover:shadow-primary/35">
              <UtensilsCrossed className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
              Restaurant
            </span>
          </Link>
          <nav className="flex flex-shrink-0 items-center gap-0.5 sm:gap-1" aria-label="Accès rapide">
            <Link
              to="/auth?mode=login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Connexion
            </Link>
            <Link to="/auth?mode=register">
              <Button size="sm" className="rounded-xl px-4 shadow-md shadow-primary/20 transition-shadow hover:shadow-lg hover:shadow-primary/25">
                S&apos;inscrire
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
        <FloatingFoodHero
          title="Better food for more people"
          description="For over a decade, we've enabled our customers to discover new tastes, delivered right to their doorstep."
          images={landingHeroImages}
          className="min-h-[calc(100dvh-3.5rem)] pt-14 sm:pt-16"
          footer={
            <>
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.96, y: 10 }}
                animate={reduce ? undefined : { opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-gradient-to-r from-card/95 to-card/80 px-5 py-2.5 text-xs font-semibold text-primary shadow-md shadow-primary/5 backdrop-blur-md sm:text-sm"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden />
                </span>
                Cuisine d&apos;exception
              </motion.div>
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={reduce ? undefined : { opacity: 1, y: 0 }}
                transition={{ delay: 0.14, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4"
              >
                <Link to="/menu" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="h-12 w-full min-w-[220px] gap-2 rounded-2xl shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:shadow-primary/30 sm:w-auto"
                  >
                    Voir le menu <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </Link>
                <Link to="/reservations" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 w-full min-w-[220px] gap-2 rounded-2xl border-2 bg-background/60 backdrop-blur-sm transition-all hover:border-primary/40 hover:bg-muted/50 sm:w-auto"
                  >
                    <CalendarDays className="h-4 w-4" aria-hidden />
                    Réserver une table
                  </Button>
                </Link>
              </motion.div>
            </>
          }
        />

        <section
          className="relative border-y border-border/60 bg-gradient-to-b from-muted/40 via-background to-muted/20 px-4 py-16 sm:px-6 sm:py-24"
          aria-labelledby="trust-heading"
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.4] dark:opacity-[0.15]"
            aria-hidden="true"
            style={{
              backgroundImage: `radial-gradient(circle at center, hsl(var(--border) / 0.6) 1px, transparent 1px)`,
              backgroundSize: '32px 32px',
            }}
          />
          <h2 id="trust-heading" className="sr-only">
            Pourquoi nous faire confiance
          </h2>
          <motion.div
            className="relative mx-auto grid max-w-5xl gap-5 sm:grid-cols-3 sm:gap-6"
            variants={reduce ? undefined : containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
          >
            {[
              { icon: Star, stat: '4,9', label: 'Note moyenne des clients' },
              { icon: Truck, stat: '30 min', label: 'Livraison & retrait fluides' },
              { icon: MapPin, stat: '1 adresse', label: 'Qualité du restaurant, chez vous' },
            ].map(({ icon: Icon, stat, label }) => (
              <motion.div
                key={label}
                variants={reduce ? undefined : trustItemVariants}
                className="group relative flex flex-col items-center overflow-hidden rounded-3xl border border-border/70 bg-card/90 px-6 py-10 text-center shadow-lg shadow-black/[0.04] backdrop-blur-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 dark:shadow-black/20"
              >
                <div
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden
                />
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-amber-500/10 text-primary ring-1 ring-primary/10 transition-transform duration-300 group-hover:scale-105">
                  <Icon className="h-7 w-7" aria-hidden />
                </div>
                <p className="text-3xl font-bold tabular-nums tracking-tight text-foreground">{stat}</p>
                <p className="mt-2 max-w-[14rem] text-sm leading-snug text-muted-foreground">{label}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        <section
          className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-28"
          aria-labelledby="how-heading"
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,hsl(var(--primary)/0.06),transparent)]"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary/90">Parcours client</p>
              <h2
                id="how-heading"
                className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
              >
                Comment ça marche
              </h2>
              <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                Trois étapes pour commander ou réserver sans friction.
              </p>
            </div>
            <motion.ul
              className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10"
              variants={reduce ? undefined : containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-40px' }}
            >
              <div
                className="pointer-events-none absolute left-0 right-0 top-12 hidden h-0.5 bg-gradient-to-r from-transparent via-border to-transparent md:block"
                aria-hidden="true"
              />
              {[
                {
                  step: '01',
                  icon: ChefHat,
                  title: 'Parcourez le menu',
                  desc: 'Filtrez par catégorie et ajoutez vos plats préférés au panier.',
                },
                {
                  step: '02',
                  icon: CalendarDays,
                  title: 'Réservez ou commandez',
                  desc: 'Livraison, retrait sur place ou table au restaurant — vous choisissez.',
                },
                {
                  step: '03',
                  icon: Sparkles,
                  title: 'Profitez des avantages',
                  desc: 'Points fidélité, historique et paiements centralisés dans votre espace.',
                },
              ].map(({ step, icon: Icon, title, desc }) => (
                <motion.li
                  key={step}
                  variants={reduce ? undefined : itemVariants}
                  className="relative rounded-3xl border border-border/80 bg-card p-8 shadow-md shadow-black/[0.04] transition-all duration-300 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5 dark:shadow-black/25 md:pt-10"
                >
                  <span className="absolute -top-3 left-8 inline-flex h-8 min-w-[2rem] items-center justify-center rounded-full border border-border bg-background px-2 text-xs font-bold tabular-nums text-primary shadow-sm">
                    {step}
                  </span>
                  <div className="mb-5 mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-primary">
                    <Icon className="h-7 w-7" aria-hidden />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </motion.li>
              ))}
            </motion.ul>
          </div>
        </section>

        <section className="px-4 pb-20 pt-4 sm:px-6 sm:pb-24" aria-labelledby="cta-heading">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-card to-accent/25 p-10 shadow-2xl shadow-primary/10 sm:p-14 md:p-16">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl dark:bg-amber-600/10"
              aria-hidden
            />
            <div className="relative flex flex-col items-center text-center">
              <h2 id="cta-heading" className="max-w-lg text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Prêt à goûter la différence ?
              </h2>
              <p className="mt-4 max-w-md text-sm text-muted-foreground sm:text-base">
                Créez un compte en un instant et accédez au menu complet, aux réservations et à la fidélité.
              </p>
              <div className="mt-10 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center sm:gap-4">
                <Link to="/auth?mode=register" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="h-12 w-full min-w-[200px] rounded-2xl shadow-lg shadow-primary/25 sm:w-auto"
                  >
                    Créer mon compte
                  </Button>
                </Link>
                <Link to="/menu" className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-12 w-full min-w-[200px] rounded-2xl border-2 bg-background/70 backdrop-blur-sm sm:w-auto"
                  >
                    Parcourir le menu
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-5xl px-6 py-12 sm:py-14">
          <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <UtensilsCrossed className="h-4 w-4" aria-hidden />
                </span>
                <span className="font-bold text-foreground">Restaurant</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Votre espace client : commandes, réservations et fidélité en un seul endroit.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-10 sm:gap-16">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Compte</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <Link to="/auth?mode=login" className="text-foreground/80 hover:text-primary">
                      Connexion
                    </Link>
                  </li>
                  <li>
                    <Link to="/auth?mode=register" className="text-foreground/80 hover:text-primary">
                      Inscription
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Découvrir</p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <Link to="/menu" className="text-foreground/80 hover:text-primary">
                      Menu
                    </Link>
                  </li>
                  <li>
                    <Link to="/reservations" className="text-foreground/80 hover:text-primary">
                      Réservations
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-center text-sm text-muted-foreground sm:flex-row sm:text-left">
            <p>© {new Date().getFullYear()} Restaurant — Espace client</p>
            <p className="text-xs sm:text-sm">Fait avec soin pour les amateurs de bonne cuisine.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
