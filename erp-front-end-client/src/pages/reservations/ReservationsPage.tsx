import { useEffect, useMemo, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  CalendarDays,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Users,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import AppLayout from '@/components/layout/AppLayout'
import { Badge, Button, Card, CardBody, Input, Skeleton, Select } from '@/components/ui'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import {
  useMyReservationsQuery,
  useAvailabilityQuery,
  useCreateReservationMutation,
  useModifyReservationMutation,
  useCancelReservationMutation,
} from '@/hooks/useReservations'
import { useTablesQuery } from '@/hooks/useTables'
import { Reservation } from '@/types/api.types'
import { formatDateTimeSafe, handleApiError } from '@/utils'
import { ErrorState } from '@/components/shared/ErrorState'
import { EmptyState } from '@/components/shared/EmptyState'
import {
  isReservationCancelled,
  parseAvailabilityForUi,
  reservationBadgeVariant,
  sortReservationsForDisplay,
} from '@/lib/reservationUi'

const reservationFormBase = z.object({
  tableId: z.string().min(1, 'Choisissez ou saisissez une table'),
  date: z.string().min(1, 'Date requise'),
  startTime: z.string().min(1, 'Heure de début requise'),
  durationHours: z.coerce.number().refine((n) => [1.5, 2, 2.5, 3].includes(n), {
    message: 'Durée invalide',
  }),
  guestCount: z.coerce.number().min(1).max(20),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof reservationFormBase>

function buildIsoRange(values: FormValues): { startAt: string; endAt: string } | null {
  const start = new Date(`${values.date}T${values.startTime}:00`)
  if (Number.isNaN(start.getTime())) {
    return null
  }
  const end = new Date(start.getTime() + values.durationHours * 60 * 60 * 1000)
  return { startAt: start.toISOString(), endAt: end.toISOString() }
}

const formSchema = reservationFormBase.superRefine((vals, ctx) => {
  if (!buildIsoRange(vals)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['startTime'],
      message: 'Date ou heure invalide',
    })
  }
})

function guestCountOf(r: Reservation): number {
  return r.guestCount ?? r.guests ?? 0
}

function notesOf(r: Reservation): string | undefined {
  return r.notes ?? r.specialRequests
}

function displayWhen(r: Reservation): string {
  if (r.startAt) {
    return formatDateTimeSafe(r.startAt, '—')
  }
  if (r.date && r.time) {
    return formatDateTimeSafe(`${r.date}T${r.time}`, '—')
  }
  return '—'
}

function parseForForm(r: Reservation): Partial<FormValues> {
  if (r.startAt) {
    const d = new Date(r.startAt)
    if (!Number.isNaN(d.getTime())) {
      const pad = (n: number) => String(n).padStart(2, '0')
      const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
      const startTime = `${pad(d.getHours())}:${pad(d.getMinutes())}`
      let durationHours = 2
      if (r.endAt) {
        const e = new Date(r.endAt)
        if (!Number.isNaN(e.getTime())) {
          durationHours = Math.round(((e.getTime() - d.getTime()) / 36e5) * 10) / 10
          if (![1.5, 2, 2.5, 3].includes(durationHours)) {
            durationHours = 2
          }
        }
      }
      return {
        tableId: r.tableId ?? '',
        date,
        startTime,
        durationHours,
        guestCount: guestCountOf(r),
        notes: notesOf(r) ?? '',
      }
    }
  }
  return {
    tableId: r.tableId ?? '',
    date: r.date?.slice(0, 10) ?? '',
    startTime: r.time?.slice(0, 5) ?? '',
    durationHours: 2,
    guestCount: guestCountOf(r),
    notes: notesOf(r) ?? '',
  }
}

const availabilityToneClass: Record<string, string> = {
  neutral: 'border-gray-200 bg-gray-50 text-gray-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-950',
  error: 'border-red-200 bg-red-50 text-red-900',
}

function ReservationsPage() {
  const reduceMotion = useReducedMotion()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Reservation | null>(null)
  const [cancelId, setCancelId] = useState<string | null>(null)

  const listQuery = useMyReservationsQuery({ limit: 50 })
  const tablesQuery = useTablesQuery()
  const createMut = useCreateReservationMutation()
  const modifyMut = useModifyReservationMutation()
  const cancelMut = useCancelReservationMutation()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tableId: '',
      date: '',
      startTime: '',
      durationHours: 2,
      guestCount: 2,
      notes: '',
    },
  })

  const dateW = form.watch('date')
  const timeW = form.watch('startTime')
  const durationW = form.watch('durationHours')
  const guestW = form.watch('guestCount')
  const guestNum = Number(guestW)
  const guestOk = !Number.isNaN(guestNum) && guestNum >= 1

  const rangeForAvailability = useMemo(() => {
    if (!dateW || !timeW || !guestOk) {
      return null
    }
    const dur = typeof durationW === 'number' && !Number.isNaN(durationW) ? durationW : 2
    const fake: FormValues = {
      tableId: 'x',
      date: dateW,
      startTime: timeW,
      durationHours: dur,
      guestCount: guestNum,
      notes: '',
    }
    return buildIsoRange(fake)
  }, [dateW, timeW, durationW, guestNum, guestOk])

  const availabilityQuery = useAvailabilityQuery({
    startAt: rangeForAvailability?.startAt ?? '',
    endAt: rangeForAvailability?.endAt ?? '',
    guestCount: guestOk ? guestNum : 0,
  })

  const availabilityUi = parseAvailabilityForUi(
    availabilityQuery.data,
    availabilityQuery.isError,
    handleApiError(availabilityQuery.error, 'impossible de joindre le serveur')
  )

  useEffect(() => {
    if (!modalOpen) {
      return
    }
    if (editing) {
      form.reset({
        tableId: '',
        date: '',
        startTime: '',
        durationHours: 2,
        guestCount: 2,
        notes: '',
        ...parseForForm(editing),
      })
    } else {
      form.reset({
        tableId: '',
        date: '',
        startTime: '',
        durationHours: 2,
        guestCount: 2,
        notes: '',
      })
    }
  }, [editing, modalOpen, form])

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (r: Reservation) => {
    setEditing(r)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
  }

  const onSubmit = form.handleSubmit((values) => {
    const range = buildIsoRange(values)
    if (!range) {
      toast.error('Date ou heure invalide.')
      return
    }
    const payload = {
      tableId: values.tableId.trim(),
      guestCount: Math.floor(Number(values.guestCount)),
      startAt: range.startAt,
      endAt: range.endAt,
      notes: values.notes?.trim() || undefined,
    }
    if (editing) {
      modifyMut.mutate(
        { id: editing.id, data: payload },
        {
          onSuccess: () => {
            toast.success('Réservation mise à jour.')
            closeModal()
          },
          onError: (e) => toast.error(handleApiError(e)),
        }
      )
    } else {
      createMut.mutate(payload, {
        onSuccess: () => {
          toast.success('Réservation créée.')
          closeModal()
        },
        onError: (e) => toast.error(handleApiError(e)),
      })
    }
  })

  const reservations = sortReservationsForDisplay(listQuery.data ?? [])
  const tables = tablesQuery.data ?? []
  const hasTableList = !tablesQuery.isError && tables.length > 0

  const tableLabelById = useMemo(() => {
    const m = new Map<string, string>()
    for (const t of tables) {
      const num = typeof t.number === 'number' ? t.number : undefined
      const label =
        typeof t.label === 'string'
          ? t.label
          : typeof t.name === 'string'
            ? t.name
            : num != null
              ? `Table ${num}`
              : `Table …${t.id.slice(-6)}`
      m.set(t.id, label)
    }
    return m
  }, [tables])

  const tableOptions = tables.map((t) => ({
    value: t.id,
    label: tableLabelById.get(t.id) ?? t.id,
  }))

  const tableLine = (r: Reservation): string => {
    if (!r.tableId) {
      return ''
    }
    return tableLabelById.get(r.tableId) ?? `Table …${String(r.tableId).slice(-6)}`
  }

  const now = Date.now()
  const upcomingCount = reservations.filter(
    (r) => r.startAt && new Date(r.startAt).getTime() >= now && !isReservationCancelled(r)
  ).length

  return (
    <AppLayout>
      <section className="space-y-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary via-amber-500 to-rose-400 p-6 text-primary-foreground shadow-lg sm:p-8"
        >
          <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-32 w-32 rounded-full bg-black/10 blur-2xl" />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-white/90">
                <Sparkles className="h-4 w-4" />
                Réservations
              </p>
              <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Votre table</h1>
              <p className="mt-2 max-w-xl text-sm text-white/90">
                Création et suivi via les endpoints{' '}
                <code className="rounded bg-black/20 px-1.5 py-0.5 text-xs">POST /reservations</code>,{' '}
                <code className="rounded bg-black/20 px-1.5 py-0.5 text-xs">GET /reservations/me</code>,{' '}
                <code className="rounded bg-black/20 px-1.5 py-0.5 text-xs">GET /reservations/availability</code>,{' '}
                <code className="rounded bg-black/20 px-1.5 py-0.5 text-xs">PATCH …/cancel</code>.
              </p>
              {upcomingCount > 0 ? (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {upcomingCount} à venir
                </p>
              ) : null}
            </div>
            <Button
              type="button"
              onClick={openCreate}
              className="shrink-0 gap-2 rounded-2xl border-0 bg-card text-primary shadow-md hover:bg-muted"
            >
              <Plus className="h-5 w-5" />
              Nouvelle réservation
            </Button>
          </div>
        </motion.div>

        {listQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
        ) : listQuery.isError ? (
          <ErrorState
            message={handleApiError(listQuery.error, 'Impossible de charger vos réservations (GET /reservations/me).')}
            onRetry={() => void listQuery.refetch()}
          />
        ) : reservations.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Aucune réservation"
            description="Réservez en quelques clics : table, date, heure, durée et nombre de convives. La disponibilité est vérifiée via GET /reservations/availability."
            actionLabel="Réserver une table"
            onAction={openCreate}
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {reservations.map((r, index) => {
              const cancelled = isReservationCancelled(r)
              const isPast = r.startAt ? new Date(r.startAt).getTime() < now : false
              const tlabel = tableLine(r)
              return (
                <motion.li
                  key={r.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : index * 0.04, duration: 0.3 }}
                >
                  <Card className="h-full overflow-hidden rounded-2xl border border-gray-100 shadow-sm transition-shadow hover:shadow-md">
                    <CardBody className="flex h-full flex-col gap-4 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <p className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                            <Clock className="h-5 w-5 shrink-0 text-primary" aria-hidden />
                            {displayWhen(r)}
                          </p>
                          <p className="flex items-center gap-2 text-sm text-gray-600">
                            <Users className="h-4 w-4 shrink-0 text-gray-400" aria-hidden />
                            {guestCountOf(r)} couvert{guestCountOf(r) > 1 ? 's' : ''}
                            {tlabel ? (
                              <>
                                <span className="text-gray-300">·</span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3.5 w-3.5 text-gray-400" aria-hidden />
                                  {tlabel}
                                </span>
                              </>
                            ) : null}
                          </p>
                          {isPast ? (
                            <span className="text-xs font-medium text-gray-400">Passée</span>
                          ) : (
                            <span className="text-xs font-medium text-emerald-600">À venir</span>
                          )}
                        </div>
                        <Badge variant={reservationBadgeVariant(String(r.status))} className="shrink-0 capitalize">
                          {r.status}
                        </Badge>
                      </div>
                      {notesOf(r) ? (
                        <p className="line-clamp-2 text-sm text-gray-500">{notesOf(r)}</p>
                      ) : null}
                      {!cancelled ? (
                        <div className="mt-auto flex flex-wrap gap-2 border-t border-gray-100 pt-3">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="gap-1 rounded-xl"
                            onClick={() => openEdit(r)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Modifier
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            size="sm"
                            className="gap-1 rounded-xl"
                            onClick={() => setCancelId(r.id)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Annuler
                          </Button>
                        </div>
                      ) : (
                        <p className="mt-auto border-t border-gray-100 pt-3 text-xs text-gray-400">
                          Réservation annulée (PATCH …/cancel).
                        </p>
                      )}
                    </CardBody>
                  </Card>
                </motion.li>
              )
            })}
          </ul>
        )}
      </section>

      <AnimatePresence>
        {modalOpen ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
            role="presentation"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={reduceMotion ? undefined : { opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reservation-dialog-title"
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="max-h-[min(90vh,720px)] w-full max-w-lg overflow-y-auto rounded-3xl border border-gray-100 bg-white p-6 shadow-2xl sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <h2 id="reservation-dialog-title" className="text-xl font-bold text-gray-900">
                    {editing ? 'Modifier la réservation' : 'Nouvelle réservation'}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    {editing
                      ? 'PATCH /reservations/:id — envoyez les champs à mettre à jour.'
                      : 'POST /reservations — tableId, guestCount, startAt, endAt, notes optionnelles.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form className="space-y-4" onSubmit={onSubmit}>
                {tablesQuery.isLoading ? (
                  <Skeleton className="h-11 w-full rounded-xl" />
                ) : hasTableList ? (
                  <Controller
                    name="tableId"
                    control={form.control}
                    render={({ field }) => (
                      <Select
                        label="Table"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        options={[{ value: '', label: 'Choisir une table' }, ...tableOptions]}
                        error={form.formState.errors.tableId?.message}
                      />
                    )}
                  />
                ) : (
                  <>
                    {tablesQuery.isError ? (
                      <p className="text-sm text-amber-800">
                        {handleApiError(tablesQuery.error, 'GET /tables indisponible.')}
                      </p>
                    ) : (
                      <p className="text-sm text-gray-600">Aucune table listée — saisissez l’identifiant.</p>
                    )}
                    <Input
                      label="Identifiant de table (tableId)"
                      placeholder="Ex. cmxxxxxxxx…"
                      {...form.register('tableId')}
                      error={form.formState.errors.tableId?.message}
                      helperText="Requis par l’API pour POST /reservations."
                    />
                  </>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Date"
                    type="date"
                    {...form.register('date')}
                    error={form.formState.errors.date?.message}
                  />
                  <Input
                    label="Heure de début"
                    type="time"
                    {...form.register('startTime')}
                    error={form.formState.errors.startTime?.message}
                  />
                </div>

                <Controller
                  name="durationHours"
                  control={form.control}
                  render={({ field }) => (
                    <Select
                      label="Durée (calcule endAt)"
                      value={String(field.value)}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      options={[
                        { value: '1.5', label: '1h30' },
                        { value: '2', label: '2h' },
                        { value: '2.5', label: '2h30' },
                        { value: '3', label: '3h' },
                      ]}
                    />
                  )}
                />

                <Input
                  label="Nombre de convives (guestCount)"
                  type="number"
                  min={1}
                  max={20}
                  {...form.register('guestCount')}
                  error={form.formState.errors.guestCount?.message}
                />

                {rangeForAvailability && guestOk ? (
                  <div
                    className={`rounded-2xl border px-4 py-3 text-sm ${availabilityToneClass[availabilityUi.tone]}`}
                  >
                    <p className="font-semibold">Disponibilité (GET /reservations/availability)</p>
                    {availabilityQuery.isFetching ? (
                      <p className="mt-1 text-gray-600">Vérification en cours…</p>
                    ) : (
                      <p className="mt-1">{availabilityUi.message}</p>
                    )}
                  </div>
                ) : null}

                <div>
                  <label htmlFor="res-notes" className="mb-2 block text-sm font-medium text-gray-700">
                    Notes (optionnel)
                  </label>
                  <textarea
                    id="res-notes"
                    className="min-h-[88px] w-full rounded-xl border border-input bg-background px-4 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-ring"
                    {...form.register('notes')}
                  />
                </div>

                <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                  <Button type="button" variant="outline" className="rounded-xl" onClick={closeModal}>
                    Fermer
                  </Button>
                  <Button
                    type="submit"
                    className="rounded-xl"
                    isLoading={createMut.isPending || modifyMut.isPending}
                  >
                    {editing ? 'Enregistrer (PATCH)' : 'Réserver (POST)'}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfirmDialog
        open={cancelId != null}
        title="Annuler la réservation ?"
        description="PATCH /reservations/:id/cancel — la réservation sera marquée comme annulée."
        confirmLabel="Confirmer l’annulation"
        onCancel={() => setCancelId(null)}
        onConfirm={() => {
          if (!cancelId) {
            return
          }
          cancelMut.mutate(cancelId, {
            onSuccess: () => {
              toast.success('Réservation annulée.')
              setCancelId(null)
            },
            onError: (e) => toast.error(handleApiError(e)),
          })
        }}
        isLoading={cancelMut.isPending}
      />
    </AppLayout>
  )
}

export default ReservationsPage
