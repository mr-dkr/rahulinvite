const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

/**
 * Venue names and addresses come from the location screenshots.
 * The ceremony is 3:45 PM on Saturday, 9 January 2027.
 */
export const site = {
  couple: {
    groom: 'Rahul Shaji',
    bride: 'Jovial Rose',
  },
  wedding: {
    dateISO: '2027-01-09T15:45:00+05:30',
    dateDisplay: 'Saturday, 9 January 2027',
    churchTime: '3:45 PM',
    receptionTime: '6:00 PM – 9:30 PM',
  },
  schedule: [
    {
      time: '3:45 PM',
      title: 'Church',
      detail: "St. Sebastian's Forane Church, Thodupuzha",
    },
    {
      time: '6:00 PM – 9:30 PM',
      title: 'Wedding',
      detail: "Jacob's Entertainments and Convention Centre",
    },
  ],
  church: {
    name: "St. Sebastian's Forane Church",
    address: 'Thodupuzha, Kerala',
    latitude: 9.895138,
    longitude: 76.70833,
  },
  reception: {
    name: "Jacob's Entertainments and Convention Centre",
    detail: 'Pandappilly, Muvattupuzha',
    address: 'Pandappilly, Muvattupuzha, Kerala',
    latitude: 9.911845,
    longitude: 76.592092,
  },
  photos: {
    stairs: asset('photos/stairs.jpg'),
    portrait: asset('photos/portrait.jpg'),
    walk: asset('photos/walk.jpg'),
    embrace: asset('photos/embrace.jpg'),
  },
  rsvp: {
    email: 'rahulshaji235@gmail.com',
    /** Digits only, with country code, for wa.me */
    whatsapp: '447444406003',
    phoneDisplay: '+44 7444 406003',
    sheetSubmitUrl:
      'https://script.google.com/macros/s/AKfycbwWupcaMAKNImDOj50hss7DoletIX1gJ9Qa89Wc_ujIcfZPgtD79xRQ6arN_ybGwcX4pA/exec',
  },
} as const

export function weddingDate(): Date | null {
  if (!site.wedding.dateISO) return null
  const date = new Date(site.wedding.dateISO)
  return Number.isNaN(date.getTime()) ? null : date
}

export function mapsEmbed(latitude: number, longitude: number) {
  return `https://maps.google.com/maps?q=${latitude},${longitude}&z=16&output=embed`
}

export function mapsDirections(latitude: number, longitude: number) {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
}

function meridiemTo24(hour: number, meridiem: string) {
  const normalized = meridiem.toUpperCase()
  if (normalized === 'AM') return hour === 12 ? 0 : hour
  return hour === 12 ? 12 : hour + 12
}

/** Clock times as they appear on the invitation, not shifted into UTC. */
function clockStamps(label: string) {
  return [...label.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)].map((match) => {
    const hour = String(meridiemTo24(Number(match[1]), match[3])).padStart(2, '0')
    return `${hour}${match[2]}00`
  })
}

function icsText(value: string) {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\n|\r/g, '\\n')
    .replace(/[,;]/g, (character) => `\\${character}`)
}

export function weddingIcs(): string | null {
  const day = site.wedding.dateISO.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const start = clockStamps(site.wedding.churchTime)[0]
  const end = clockStamps(site.wedding.receptionTime).at(-1)
  if (!day || !start || !end) return null

  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const description = [
    `Holy Matrimony at ${site.wedding.churchTime}, ${site.church.name}, ${site.church.address}.`,
    `Reception ${site.wedding.receptionTime} at ${site.reception.name}, ${site.reception.detail}.`,
  ].join(' ')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rahul and Jovial//Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'X-LIC-LOCATION:Asia/Kolkata',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'DTSTART:19700101T000000',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    'UID:rahul-jovial-wedding@rahulinvitesyou',
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=Asia/Kolkata:${day[1]}${day[2]}${day[3]}T${start}`,
    `DTEND;TZID=Asia/Kolkata:${day[1]}${day[2]}${day[3]}T${end}`,
    `SUMMARY:${icsText('Wedding of Rahul Shaji and Jovial Rose')}`,
    `DESCRIPTION:${icsText(description)}`,
    `LOCATION:${icsText(`${site.church.name}, ${site.church.address}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
