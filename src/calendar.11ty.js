// The "Add to calendar" file. An all-day event until the times are set; then it runs from guest arrival to the end.
export const data = { permalink: "/brett-and-caitlin-wedding.ics", eleventyExcludeFromCollections: true };

const esc = (s) => String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n");

export function render({ site }) {
  const timed = site.arrivalTime && site.ceremonyTime && site.endTime;
  const day = site.date.replace(/-/g, "");
  const next = new Date(Date.parse(site.date) + 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  const v = site.venue;
  const when = timed
    ? [`DTSTART:${this.calStamp(site.date, site.arrivalTime)}`, `DTEND:${this.calStamp(site.date, site.endTime)}`]
    : [`DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`];
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Brett and Caitlin//Wedding//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:wedding-${day}@brett-and-caitlin`,
    "DTSTAMP:20261230T000000Z",
    "SEQUENCE:1", // raise this (and DTSTAMP) when the times change, so a re-added event replaces the old one
    ...when,
    `SUMMARY:${esc(`${site.names[0]} & ${site.names[1]}'s wedding`)}`,
    `LOCATION:${esc(`${v.name}, ${v.street}, ${v.city}, ${v.state} ${v.zip}`)}`,
    `DESCRIPTION:${esc(`${timed ? `Guests arrive at ${this.clock(site.arrivalTime)}. The ceremony starts at ${this.clock(site.ceremonyTime)}.\n` : ""}Details and RSVP: ${site.url}/`)}`,
    `URL:${site.url}/`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
