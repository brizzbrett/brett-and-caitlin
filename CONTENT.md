# What the site still needs from Brett & Caitlin

The site is live with "coming soon" notes wherever something isn't decided. Each item below says where it goes. You can edit the file yourself, or just send Claude the answers.

## Things only you can write

| What | Where it goes | Until then the site shows |
|---|---|---|
| How you met, the proposal (a few short paragraphs each, a photo optional) | `src/_data/story.json` → `chapters` | "Our story is on its way" |
| More photos, e.g. engagement photos (63 photos in four groups added 2026-12-19; originals are fine, they are resized automatically) | put files in `src/assets/photos/gallery/`, list them in `src/_data/gallery.json` under a group's `photos` as `{ "file": "gallery/name.jpg", "alt": "what's in the photo" }`; a new `{ "title", "photos" }` entry adds a group. They show on the Photos page (`/story/photos/`, part of Our story, so the site keeps its seven flowers). The home page and Our story show a few at a time, picked at random and changed every 10 seconds; a group with `"featured": true` (The two of us) comes up more often | "Engagement photos are coming" |
| Wedding party: names, roles, optional photos | `src/_data/story.json` → `party` | (section hidden) |
| A contact email for guest questions | `src/_data/site.json` → `contactEmail` | (FAQ question and footer line hidden) |

## Decisions

| Question | Where | Until then |
|---|---|---|
| Ceremony time, and the times of the other parts of the day | `site.json` → `ceremonyTime` (`"16:30"` style), `schedule.json` → `day[].time` | "Time to come"; the calendar file is an all-day event |
| Any weekend events (welcome party Saturday, rehearsal dinner, Monday brunch)? One idea: Saturday May 1 falls on Valborg weekend, Sweden's bonfire welcome to spring, which would make a natural welcome-party theme | `schedule.json` → `weekend` | (section hidden) |
| Dress code | the "What should I wear?" answer in `faq.json` | "We'll share the dress code with the invitations" |
| Plus-ones: only named guests, or some parties? | the "Can I bring a date?" answer in `faq.json`, plus the `Plus-one` column in the Sheet | (question hidden) |
| Kids invited? | the "Are kids invited?" answer in `faq.json` | (question hidden) |
| Unplugged ceremony? | the "Can I take photos during the ceremony?" answer in `faq.json` | (question hidden) |
| ~~Dinner choices to ask about in the RSVP~~ Done: three entrees | `site.json` → `meals` (`name`, `detail`, `tags`, `contains`; the Sheet gets the `name`) | no meal question when `null` |
| Kids' dinner choices | not built yet; children aren't asked | guests marked as children see no dinner question |
| Wedding hashtag | `site.json` → `hashtag` | none |
| Gifts (done 2026-11-14) | `src/_data/gifts.json`: the Japan trip fund text, both Venmo handles, and the Zelle QR code in `src/static/gifts/` | live |
| Hotel room blocks | `travel.json` → `hotelBlocks`: `{ "name", "address", "drive", "code", "cutoff": "2027-04-01", "url" }` | "Room blocks are coming" plus the list of nearby hotels |

## Assumptions to confirm (already on the site)

- **RSVP deadline: Sunday, March 28, 2027** (five weeks out; confirmed by Brett on 2026-11-14). Change it in `site.json` → `rsvpDeadline` and in the Sheet's Settings tab.
- "Please arrive about 30 minutes early" (Schedule, FAQ).
- "The night wraps up around 11 PM" (Schedule). That's Dover Hall's usual end time.
- Accessibility: "let us know in your RSVP and we'll make sure someone's there to help" (FAQ).
- The hotel list and drive times are from public listings and a routing estimate without traffic. Hyatt House Short Pump, Aloft Richmond West and Residence Inn Richmond Northwest are tagged as Dover Hall partner hotels, from Dover Hall's FAQ.
- "Things to do" is a starter list (VMFA, Maymont, Lewis Ginter, Belle Isle, Carytown, Scott's Addition, Hardywood West Creek, Hollywood Cemetery). Swap in your own favorites.

## To ask your Dover Hall event manager

- Which entrance guests should put in their GPS (the routing suggests Millers Lane). The site currently says to use 1500 Manakin Rd.
- The music cutoff (the FAQ says 11 PM; elsewhere it says there's no end time inside).
- Whether 7 Lady Vineyards' tasting room on the estate will be open by May 2027 (it would be a great "things to do" entry).

## Turning on RSVPs

Follow `apps-script/SETUP.md` (about 15 minutes). It needs your Google account, so it's the one step Claude can't do for you.
