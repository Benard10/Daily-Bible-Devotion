const day = (year, month, date) => new Date(Date.UTC(year, month - 1, date))
const shift = (date, days) => day(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate() + days)
const key = (date) => date.toISOString().slice(0, 10)

function easterSunday(year) {
  // Gregorian computus (Meeus/Jones/Butcher).
  const golden = year % 19
  const century = Math.floor(year / 100)
  const withinCentury = year % 100
  const leapCenturies = Math.floor(century / 4)
  const lunarCorrection = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3)
  const epact = (19 * golden + century - leapCenturies - lunarCorrection + 15) % 30
  const weekday = (32 + 2 * (century % 4) + 2 * Math.floor(withinCentury / 4) - epact - withinCentury % 4) % 7
  const correction = Math.floor((golden + 11 * epact + 22 * weekday) / 451)
  const offset = epact + weekday - 7 * correction + 114
  return day(year, Math.floor(offset / 31), offset % 31 + 1)
}

export function liturgicalDates(year) {
  const easter = easterSunday(year)
  const november27 = day(year, 11, 27)
  const january6 = day(year, 1, 6)
  return {
    baptism: key(shift(january6, 7 - january6.getUTCDay())),
    ash: key(shift(easter, -46)),
    palm: key(shift(easter, -7)),
    thursday: key(shift(easter, -3)),
    friday: key(shift(easter, -2)),
    saturday: key(shift(easter, -1)),
    easter: key(easter),
    pentecost: key(shift(easter, 49)),
    advent: key(shift(november27, (7 - november27.getUTCDay()) % 7)),
  }
}

export function seasonFor(date) {
  const year = Number(date.slice(0, 4))
  const dates = liturgicalDates(year)
  if (date >= year + '-12-25' || date <= dates.baptism) return 'christmas'
  if (date >= dates.advent) return 'advent'
  if (date >= dates.ash && date <= dates.thursday) return 'lent'
  if (date > dates.thursday && date < dates.easter) return 'triduum'
  if (date >= dates.easter && date <= dates.pentecost) return 'easter'
  return 'ordinary'
}

export function seasonLabel(date) {
  const dates = liturgicalDates(Number(date.slice(0, 4)))
  if (date === dates.ash) return 'Ash Wednesday'
  if (date === dates.palm) return 'Palm Sunday'
  if (date === dates.thursday) return 'Holy Thursday'
  if (date === dates.friday) return 'Good Friday'
  if (date === dates.saturday) return 'Holy Saturday'
  if (date === dates.easter) return 'Easter Sunday'
  if (date === dates.pentecost) return 'Pentecost Sunday'
  return seasons[seasonFor(date)].name
}

export const seasons = {
  advent: {
    name: 'Advent',
    description: 'Four Sundays of preparation for Christmas and of looking forward to Christ’s return. From December 17 to 23, the O Antiphons accompany the Magnificat at Evening Prayer.',
    scripture: ['Luke 1:26–38 · The Annunciation', '2026-12-20'],
    prayers: {
      'While lighting the Advent wreath': 'Lord Jesus, as this light grows week by week, teach me to wait with hope and to make room for you in the way I welcome others. Amen.',
      'Waiting with Mary': 'Lord, give me the courage Mary showed when she said yes. Help me receive your word and carry it into the choices I make today. Amen.',
    },
    resource: ['Advent wreath blessing', '#advent-wreath'],
    additional: ['The O Antiphons', '#advent-antiphons'],
  },
  christmas: {
    name: 'Christmas',
    description: 'Celebrate the birth of Jesus and his revelation to the nations. The season begins on Christmas Eve with the celebration of the Nativity and ends with the Baptism of the Lord.',
    scripture: ['Luke 2:16–21 · The shepherds visit Jesus', '2027-01-01'],
    prayers: {
      'At the Nativity scene': 'Jesus, born among the poor, help our home welcome you. Give us eyes to recognize you in those who are overlooked and the generosity to make room for them. Amen.',
      'Epiphany': 'Lord, as you drew the Magi to Christ, guide us toward your Son. Teach us to offer him our time and gifts and to share his light with others. Amen.',
      'Baptism of the Lord': 'Father, thank you for calling me to belong to Christ. Help me live my baptism today with faith, kindness, and courage. Amen.',
    },
    resource: ['Christmas prayers and traditions', 'https://www.usccb.org/prayer-worship/liturgical-year/christmas'],
  },
  lent: {
    name: 'Lent',
    description: 'Prepare for Easter through prayer, fasting, and almsgiving. Lent begins on Ash Wednesday and ends before the evening Mass of the Lord’s Supper on Holy Thursday.',
    scripture: ['Matthew 6:1–6, 16–18 · Almsgiving, prayer, and fasting', '2027-02-10'],
    resource: ['Lenten prayers, psalms, and Stations', '#lent'],
  },
  triduum: {
    name: 'Easter Triduum',
    description: 'The Triduum begins with the evening Mass on Holy Thursday, reaches its high point at the Easter Vigil, and closes with Evening Prayer on Easter Sunday.',
    scripture: ['John 13:1–15 · Jesus washes his disciples’ feet', '2027-03-25'],
    prayers: {
      'Holy Thursday evening': 'Jesus, you knelt to serve your friends. Give me the humility to receive your love and to serve those entrusted to me. Amen.',
      'Good Friday': 'Jesus, draw me close to your cross. Be near everyone who suffers today, and show me how to stay beside them. Amen.',
      'Holy Saturday': 'Lord, in the silence of the tomb, teach me to wait with hope. Be near those who grieve and those who cannot yet see a way forward. Amen.',
    },
    resource: ['The Easter Triduum', 'https://www.usccb.org/prayer-worship/liturgical-year/triduum'],
    additional: ['Scriptural Way of the Cross', '#lent'],
  },
  easter: {
    name: 'Easter',
    description: 'The fifty days from Easter Sunday through Pentecost celebrate Christ’s Resurrection and the gift of the Holy Spirit.',
    scripture: ['John 20:11–18 · Jesus appears to Mary Magdalene', '2027-03-30'],
    prayers: {
      'Easter morning': 'Risen Jesus, you called Mary by name when she could see only loss. Open my eyes to your presence and give me courage to share the hope you give. Amen.',
      'Awaiting the Holy Spirit': 'Lord Jesus, keep me faithful in prayer as the disciples prayed together. Let the Holy Spirit prepare me to serve and speak with courage. Amen.',
      'Pentecost': 'Come, Holy Spirit. Give us wisdom to listen well, courage to speak truthfully, and charity across the differences that divide us. Amen.',
    },
    resource: ['Regina Caeli', 'https://www.usccb.org/prayers/regina-caeli'],
    additional: ['The fifty days of Easter', 'https://www.usccb.org/prayer-worship/liturgical-year/easter'],
  },
  ordinary: {
    name: 'Ordinary Time',
    description: 'The weeks after Christmas and after Easter Time invite us to follow Jesus in the everyday work of discipleship.',
    scripture: ['Mark 1:14–20 · The call of the first disciples', '2027-01-11'],
    prayers: {
      'Morning offering': 'Father, I offer you the work, rest, and encounters of this day. Let me notice where Christ is calling me and answer with patience and love. Amen.',
      'Prayer after the Gospel': 'Jesus, help me carry one word from today’s Gospel into a real choice. Make me a faithful disciple in the work already before me. Amen.',
    },
    resource: ['Ordinary Time', 'https://www.usccb.org/prayer-worship/liturgical-year/ordinary-time'],
  },
}
