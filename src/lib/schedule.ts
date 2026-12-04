import type { Program } from '../data/models'

export const STATION_TIME_ZONE = 'Africa/Khartoum'

const getStationParts = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STATION_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  return Object.fromEntries(parts.map(({ type, value }) => [type, value])) as Record<string, string>
}

const timeToMinutes = (value: string) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return Number.NaN
  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : Number.NaN
}

export function stationWeekdayForDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  if (date.toISOString().slice(0, 10) !== value) return ''
  return new Intl.DateTimeFormat('ar-SD', { timeZone: STATION_TIME_ZONE, weekday: 'long' }).format(date)
}

function programInterval(program: Program) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(program.date)) return null
  const [year, month, day] = program.date.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  if (date.toISOString().slice(0, 10) !== program.date) return null
  const startMinutes = timeToMinutes(program.startTime)
  const endMinutes = timeToMinutes(program.endTime)
  if (!Number.isFinite(startMinutes) || !Number.isFinite(endMinutes)) return null
  const midnight = Date.UTC(year, month - 1, day)
  const start = midnight + startMinutes * 60_000
  let end = midnight + endMinutes * 60_000
  if (end <= start) end += 24 * 60 * 60_000
  return { start, end }
}

export function findScheduleConflict(candidate: Program, programs: Program[]) {
  if (!candidate.published) return undefined
  const candidateInterval = programInterval(candidate)
  if (!candidateInterval) return undefined
  return programs.find((program) => {
    if (!program.published || program.id === candidate.id) return false
    const existingInterval = programInterval(program)
    return Boolean(existingInterval && candidateInterval.start < existingInterval.end && existingInterval.start < candidateInterval.end)
  })
}

const shiftDate = (date: string, offset: number) => {
  const [year, month, day] = date.split('-').map(Number)
  const shifted = new Date(Date.UTC(year, month - 1, day + offset))
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}-${String(shifted.getUTCDate()).padStart(2, '0')}`
}

export function getProgramSchedule(programs: Program[], now = new Date()) {
  const parts = getStationParts(now)
  const today = `${parts.year}-${parts.month}-${parts.day}`
  const yesterday = shiftDate(today, -1)
  const currentMinutes = Number(parts.hour) * 60 + Number(parts.minute)
  const published = programs.filter((program) => program.published && program.date)

  const currentPrograms = published.filter((program) => {
    const start = timeToMinutes(program.startTime)
    const end = timeToMinutes(program.endTime)
    if (!Number.isFinite(start) || !Number.isFinite(end)) return false
    if (program.date === today) return end >= start ? currentMinutes >= start && currentMinutes < end : currentMinutes >= start
    return program.date === yesterday && end < start && currentMinutes < end
  })

  const upcoming = published
    .filter((program) => program.date === today && timeToMinutes(program.startTime) > currentMinutes)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))[0]

  return { current: currentPrograms.length === 1 ? currentPrograms[0] : undefined, conflict: currentPrograms.length > 1, upcoming, today }
}

export function formatScheduleDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('ar-SD', { timeZone: STATION_TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric' })
    .format(new Date(Date.UTC(year, month - 1, day, 12)))
}

export function stationToday() {
  const parts = getStationParts(new Date())
  return `${parts.year}-${parts.month}-${parts.day}`
}
