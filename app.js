import { prayers, mysteries, mysteriesByDay, rosarySteps } from './prayers.js'
import { lentenPrayers, penitentialPsalms, stations } from './lent.js'
import { seasonFor, seasonLabel, seasons } from './seasons.js'

const byId = (id) => document.getElementById(id)
const androidClock = window.DailyDevotionsClock
if (androidClock) {
  for (const link of document.querySelectorAll('a[target="_blank"]')) link.removeAttribute('target')
}
const pad = (number) => String(number).padStart(2, '0')
const localDate = (date) => [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
const dateInput = byId('date')
const dateLabel = new Intl.DateTimeFormat('en', { dateStyle: 'full' })
const dateFromKey = (value) => new Date(value + 'T12:00:00')
const readingRoute = (value, gospelOnly = false) => '#reading/' + value + (gospelOnly ? '/gospel' : '')
const isReadingDate = (value) => value >= dateInput.min && value <= dateInput.max
function offsetDate(value, days) {
  const date = dateFromKey(value)
  date.setDate(date.getDate() + days)
  return localDate(date)
}

function showReading(value) {
  dateInput.value = value
  byId('calendar-date').textContent = dateLabel.format(dateFromKey(value))
  byId('selected-reading-link').href = readingRoute(value)
  byId('previous').disabled = value === dateInput.min
  byId('next').disabled = value === dateInput.max
  byId('reading-season').textContent = seasonLabel(value) + ' · Seasonal prayers'
}

let deviceToday
let selectedDate
let followToday = true

function syncDeviceDate() {
  const today = localDate(new Date())
  if (today === deviceToday) return
  deviceToday = today
  byId('reading-date').textContent = dateLabel.format(dateFromKey(today))
  byId('daily-link').href = readingRoute(today)
  byId('today').disabled = !isReadingDate(today)
  if (followToday) {
    selectedDate = today < dateInput.min ? dateInput.min : today > dateInput.max ? dateInput.max : today
    showReading(selectedDate)
  }
}

function selectCalendarDate(value) {
  selectedDate = value
  followToday = value === deviceToday
  showReading(value)
}

syncDeviceDate()
dateInput.addEventListener('change', () => {
  if (dateInput.validity.valid) selectCalendarDate(dateInput.value)
  else showReading(selectedDate)
})
byId('previous').onclick = () => selectCalendarDate(offsetDate(selectedDate, -1))
byId('next').onclick = () => selectCalendarDate(offsetDate(selectedDate, 1))
byId('today').onclick = () => {
  syncDeviceDate()
  if (isReadingDate(deviceToday)) selectCalendarDate(deviceToday)
}
byId('daily-link').addEventListener('click', syncDeviceDate)
window.addEventListener('focus', syncDeviceDate)
document.addEventListener('visibilitychange', syncDeviceDate)
window.setInterval(syncDeviceDate, 15000)

const sections = [...document.querySelectorAll('main > section')]
const seasonPicker = byId('season-picker')
for (const [id, season] of Object.entries(seasons)) seasonPicker.add(new Option(season.name, id))
seasonPicker.value = seasonFor(localDate(new Date()))
seasonPicker.onchange = showSeason
byId('reading-season').onclick = () => {
  seasonPicker.value = seasonFor(dateInput.value)
  showSeason()
}
showSeason()

function showSection() {
  const match = /^#reading\/(\d{4}-\d{2}-\d{2})(\/gospel)?$/.exec(location.hash)
  const readingDate = match?.[1]
  const gospelOnly = Boolean(match?.[2])
  const active = readingDate ? byId('reading') : sections.find((section) => '#' + section.id === location.hash) ?? sections[0]
  for (const section of sections) section.hidden = section !== active
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + active.id || (['lent', 'seasons', 'mass', 'advent-wreath', 'advent-antiphons'].includes(active.id) && link.hash === '#prayers')
        || (active.id === 'reading' && link.hash === (gospelOnly ? '#prayers' : '#readings'))) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  window.scrollTo(0, 0)
  if (readingDate) {
    byId('reader-title').focus({ preventScroll: true })
    void showPassages(readingDate, gospelOnly)
  }
}

function showPassages(value, gospelOnly) {
  const date = dateFromKey(value)
  const validDate = Number.isFinite(date.getTime()) && localDate(date) === value
  const status = byId('reader-status')
  const passages = byId('reader-passages')
  const credit = byId('reader-credit')
  const celebration = byId('reader-celebration')
  const fullDay = byId('reader-full-day')
  const back = byId('reader-back')
  back.href = gospelOnly ? '#seasons' : '#readings'
  back.textContent = gospelOnly ? '← Liturgical year' : '← Reading calendar'
  byId('reader-title').textContent = gospelOnly ? 'Seasonal Scripture' : 'Mass readings'
  byId('reader-date').textContent = validDate && !gospelOnly ? dateLabel.format(date) : ''
  passages.replaceChildren()
  celebration.textContent = ''
  credit.hidden = true
  fullDay.hidden = true
  for (const [id, offset] of [['reader-previous', -1], ['reader-next', 1]]) {
    const link = byId(id)
    const adjacent = validDate ? offsetDate(value, offset) : ''
    link.hidden = gospelOnly || !validDate || !isReadingDate(value) || !isReadingDate(adjacent)
    if (!link.hidden) link.href = readingRoute(adjacent)
  }
  if (!validDate || !isReadingDate(value)) {
    status.textContent = 'Choose a date from January 2026 through December 2027 in the reading calendar.'
    return
  }
  if (!gospelOnly) selectCalendarDate(value)
  const [year, month, day] = value.split('-')
  const officialPage = 'https://bible.usccb.org/bible/readings/' + month + day + year.slice(-2) + '.cfm'
  status.textContent = 'Read the Scripture for this date on the USCCB website.'
  passages.append(linkedParagraph('Open USCCB readings for this date', officialPage))
  credit.hidden = false
}
window.addEventListener('hashchange', showSection)
showSection()

function prayerDetails(name, prayer = prayers[name]) {
  const details = document.createElement('details')
  const summary = document.createElement('summary')
  const text = document.createElement('p')
  summary.textContent = name
  text.textContent = prayer
  details.append(summary, text)
  return details
}

function linkedParagraph(label, href) {
  const paragraph = document.createElement('p')
  const link = document.createElement('a')
  link.href = href
  link.textContent = label
  paragraph.append(link)
  return paragraph
}

function showSeason() {
  const season = seasons[seasonPicker.value]
  const heading = document.createElement('h2')
  const description = document.createElement('p')
  heading.textContent = season.name
  description.textContent = season.description
  const [reference, date] = season.scripture
  const reading = linkedParagraph(reference, readingRoute(date, true))
  const content = [heading, description, reading]
  for (const [name, prayer] of Object.entries(season.prayers ?? {})) content.push(prayerDetails(name, prayer))
  content.push(linkedParagraph(...season.resource))
  if (season.additional) content.push(linkedParagraph(...season.additional))
  byId('season-content').replaceChildren(...content)
}
for (const name of ['Our Father', 'Hail Mary', ...Object.keys(prayers).filter((name) => !['Our Father', 'Hail Mary'].includes(name))]) {
  byId('prayer-list').append(prayerDetails(name))
}

for (const [name, prayer] of Object.entries(lentenPrayers)) {
  byId('lent-prayers').append(prayerDetails(name, prayer))
}
for (const psalm of penitentialPsalms) {
  const item = document.createElement('li')
  const link = document.createElement('a')
  link.href = 'https://bible.usccb.org/bible/psalms/' + psalm
  link.textContent = 'Psalm ' + psalm
  item.append(link)
  byId('penitential-psalms').append(item)
}

let stationIndex = 0
function showStation() {
  const [name, reference, prayer] = stations[stationIndex]
  const count = document.createElement('p')
  const title = document.createElement('h3')
  const scripture = document.createElement('p')
  const text = document.createElement('p')
  count.className = 'eyebrow'
  count.textContent = 'Station ' + (stationIndex + 1) + ' of ' + stations.length
  title.textContent = name
  scripture.textContent = reference
  text.textContent = prayer + ' Amen.'
  byId('lent-station').replaceChildren(count, title, scripture, text)
  byId('previous-station').disabled = stationIndex === 0
  byId('next-station').textContent = stationIndex === stations.length - 1 ? 'Start again' : 'Next station'
}
byId('previous-station').onclick = () => { stationIndex--; showStation() }
byId('next-station').onclick = () => { stationIndex = (stationIndex + 1) % stations.length; showStation() }
showStation()

const mysterySelect = byId('mysteries')
for (const group of Object.keys(mysteries)) mysterySelect.add(new Option(group + ' Mysteries', group))
const todaysMysteries = mysteriesByDay[new Date().getDay()]
mysterySelect.value = todaysMysteries
byId('rosary-shortcut').textContent = todaysMysteries + ' Mysteries today'

let stepIndex = 0
let crossAnimation
function showStep() {
  const group = mysterySelect.value
  const steps = rosarySteps(group)
  const { title, instruction, names } = steps[stepIndex]
  const heading = document.createElement('h2')
  const paragraph = document.createElement('p')
  heading.textContent = title
  paragraph.textContent = instruction
  byId('rosary-step').replaceChildren(heading, paragraph, ...names.map((name) => prayerDetails(name)))
  byId('step-count').textContent = 'Step ' + (stepIndex + 1) + ' of ' + steps.length
  const cross = byId('rosary-cross')
  cross.style.setProperty('--step-angle', (stepIndex * 360 / steps.length) + 'deg')
  const crossShape = cross.lastElementChild
  if (crossShape.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    crossAnimation?.cancel()
    crossAnimation = crossShape.animate(
      [{ transform: 'scale(.84)', opacity: .55 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 350, easing: 'ease-out' },
    )
  }
  byId('mystery-days').textContent = mysteries[group].days
  byId('back-step').disabled = stepIndex === 0
  byId('next-step').textContent = stepIndex === steps.length - 1 ? 'Start again' : 'Next step'
}
mysterySelect.onchange = () => { stepIndex = 0; showStep() }
byId('back-step').onclick = () => { stepIndex--; showStep() }
byId('next-step').onclick = () => { stepIndex = (stepIndex + 1) % rosarySteps(mysterySelect.value).length; showStep() }
showStep()

const storageKey = 'daily-devotions-reminder'
const defaultReminder = { enabled: false, time: '07:00', days: [0, 1, 2, 3, 4, 5, 6] }
const validReminderTime = /^([01]\d|2[0-3]):[0-5]\d$/
function readStorage(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function loadReminder() {
  try {
    const saved = JSON.parse(readStorage(storageKey))
    if (saved && typeof saved.enabled === 'boolean' && validReminderTime.test(saved.time)
        && Array.isArray(saved.days) && saved.days.every((day) => defaultReminder.days.includes(day))) return saved
  } catch { /* Use defaults if settings cannot be read. */ }
  return defaultReminder
}

let reminder = loadReminder()
let lastAlarm = readStorage(storageKey + '-last')
const form = byId('reminder-form')
const status = byId('reminder-status')
const clockButton = byId('clock-alarm')
const dayInputs = []
const weekdays = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' })
for (const day of defaultReminder.days) {
  const label = document.createElement('label')
  const input = document.createElement('input')
  input.type = 'checkbox'
  input.name = 'day'
  input.value = day
  dayInputs.push(input)
  label.append(input, weekdays.format(new Date(Date.UTC(2026, 0, 4 + day))))
  byId('days').append(label)
}

function refreshReminderForm() {
  form.elements.enabled.checked = reminder.enabled
  form.elements.time.value = reminder.time
  for (const input of dayInputs) input.checked = reminder.days.includes(Number(input.value))
  clockButton.disabled = !reminder.enabled || !reminder.days.length
}
refreshReminderForm()

if (androidClock) {
  clockButton.hidden = false
  byId('clock-help').hidden = false
  form.addEventListener('input', () => { clockButton.disabled = true })
  clockButton.onclick = () => {
    if (!reminder.enabled || !reminder.days.length) return
    const [hour, minute] = reminder.time.split(':').map(Number)
    const dayMask = reminder.days.reduce((mask, day) => mask | (1 << day), 0)
    androidClock.setAlarm(hour, minute, dayMask)
  }
}

let audio
async function prepareAudio() {
  if (!window.AudioContext) return false
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') await audio.resume()
    return audio.state === 'running'
  } catch { return false }
}

function playChime() {
  if (audio?.state !== 'running') return false
  const start = audio.currentTime
  for (const [index, frequency] of [523.25, 659.25, 783.99].entries()) {
    const tone = audio.createOscillator()
    const volume = audio.createGain()
    const time = start + index * 0.22
    tone.frequency.value = frequency
    volume.gain.setValueAtTime(0.0001, time)
    volume.gain.exponentialRampToValueAtTime(0.13, time + 0.04)
    volume.gain.exponentialRampToValueAtTime(0.0001, time + 0.65)
    tone.connect(volume).connect(audio.destination)
    tone.start(time)
    tone.stop(time + 0.65)
  }
  return true
}

byId('test-sound').onclick = async () => {
  const ready = await prepareAudio()
  status.textContent = ready && playChime() ? 'Playing the reminder chime.' : 'Audio is unavailable in this browser.'
}
document.addEventListener('pointerdown', () => { if (reminder.enabled) void prepareAudio() })

form.onsubmit = (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const candidate = { enabled: data.has('enabled'), time: data.get('time'), days: data.getAll('day').map(Number) }
  if (!validReminderTime.test(candidate.time)) {
    status.textContent = 'Choose a valid reminder time.'
    return
  }
  if (candidate.enabled && !candidate.days.length) {
    status.textContent = 'Choose at least one repeat day.'
    return
  }
  reminder = candidate
  refreshReminderForm()
  if (reminder.enabled) void prepareAudio()
  try {
    localStorage.setItem(storageKey, JSON.stringify(reminder))
    status.textContent = reminder.enabled ? 'Reminder saved.' : 'Reminder turned off.'
  } catch {
    status.textContent = 'Settings apply to this session. Browser storage is unavailable.'
  }
}

const alarm = byId('alarm')
function checkReminder() {
  if (!reminder.enabled) return
  const now = new Date()
  const time = pad(now.getHours()) + ':' + pad(now.getMinutes())
  if (time !== reminder.time || !reminder.days.includes(now.getDay())) return
  const slot = localDate(now) + 'T' + time
  if (lastAlarm === slot || readStorage(storageKey + '-last') === slot) return
  lastAlarm = slot
  try { localStorage.setItem(storageKey + '-last', slot) } catch { /* Deduplicate in this tab. */ }
  if (!alarm.open) alarm.showModal()
  playChime()
}
window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    reminder = loadReminder()
    refreshReminderForm()
  }
})
document.addEventListener('visibilitychange', checkReminder)
window.setInterval(checkReminder, 1000)
