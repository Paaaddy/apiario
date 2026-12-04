# Persona review — December 2026

Five personas walked the current app (master `2d7e51b`, mobile viewport 390×844, English,
fresh install through onboarding) and the source behind each screen. This document records
what each persona needs, where the app falls short for them, and which features were built
in response. Each feature ships as its own pull request.

## Personas

### 1. Lena — first-year hobbyist
34, Munich, two colonies bought from her club this spring. Uses the app on her phone at
the hive, gloves on, slightly anxious about doing something wrong.

- **Needs:** "What do I do now?" in plain words; reassurance that the colony is fine; a
  clear warning before it is not.
- **Walk-through:** Onboarding is quick and friendly. Season tab shows a good, sourced task
  list with bee-welfare notes. But the first card she sees under *Next actions* reads
  "Record a dated inspection for Hive 1 — A valid inspection date is needed for dated
  guidance." She has never inspected; the copy talks about data validity, not her bees,
  and with more than one colony it repeats once per colony.
- **Gaps:** Varroa per 100 bees is recorded, but nothing tells her whether her number is
  good or bad *for this time of year*. The Learn card has the thresholds, the inspection
  card does not.

### 2. Werner — experienced club beekeeper
67, 30 years of keeping bees, 12 colonies on two stands, treasurer of the local
Imkerverein. Writes things down because the vet office may ask.

- **Needs:** Speed, overview across many colonies, and record keeping that satisfies the
  legal treatment record (German *Bestandsbuch* for veterinary medicines on food-producing
  animals).
- **Walk-through:** Picking "10 or more" seeds ten colonies; the Season tab then shows a
  wall of identical per-colony setup cards. Inspections capture a treatment, but there is
  no way to list every treatment across colonies or hand it to someone.
- **Gaps:** No treatment register; no export besides the full JSON backup.

### 3. Aylin — data-minded urban beekeeper
28, Berlin rooftop, three colonies, product designer. Likes seeing her season at a glance
and sharing it.

- **Needs:** Trends, totals and a story of her year; something worth sharing with
  neighbours who get her honey.
- **Walk-through:** Colony detail has sparklines and total harvest — good. Nothing
  summarises the year across colonies.
- **Gaps:** No season or year review; nothing shareable beyond the raw backup.

### 4. Jonas — club mentor (Imkerpate)
45, mentors four beginners. Gets photos and WhatsApp messages asking "is this normal?".

- **Needs:** A short, structured status of a mentee's colony he can read in a chat
  message: last inspection, queen, brood, stores, varroa, treatment.
- **Walk-through:** The app has a share helper (Web Share with clipboard fallback), but no
  screen uses it for colony data.
- **Gaps:** No way to send a colony status to a mentor.

### 5. Marie — outdoor, low-vision user
52, uses large text, works in bright sun with a veil on. Relies on hands-free mode.

- **Needs:** Large targets, clear status without reading long paragraphs, colour plus text
  (never colour alone).
- **Walk-through:** Voice mode, large bottom navigation and labelled buttons work well. The
  install hint floats over the task list and Colony list until dismissed. Status is mostly
  prose; there is no at-a-glance health signal per colony.
- **Gaps:** A colour-plus-label health signal for the most dangerous problem (varroa) would
  help her most.

## Findings, ranked

| # | Finding | Personas | Severity |
|---|---|---|---|
| 1 | Varroa counts have no seasonal judgement; beginners cannot tell whether 2 mites/100 bees is fine (October) or alarming (March) | Lena, Marie, Werner | High — varroa is the leading cause of colony loss |
| 2 | No treatment register or export for legal record keeping | Werner | High for experienced keepers |
| 3 | Never-inspected colonies produce one confusing "valid inspection date" card per colony | Lena, Werner | Medium — first impression after onboarding |
| 4 | No shareable colony status for mentors | Jonas, Lena | Medium |
| 5 | No year review across colonies | Aylin, Werner | Medium — engagement and reflection |
| 6 | Install hint overlaps content until dismissed | Marie | Low — dismissible, noted for later |

## What was built

| Pull request | Feature | Addresses |
|---|---|---|
| `feat/review` | This review, plus grouped, plain-language first-inspection Next actions | 3 |
| `feat/varroa` | **Varroa traffic light** — seasonal threshold (1/100 bees Nov–Apr, 3/100 May–Oct, per the sourced Learn entry) shown as colour + label on inspections and colonies | 1 |
| `feat/treatments` | **Treatment register** — every recorded treatment across colonies in one list, exportable as CSV for the *Bestandsbuch* | 2 |
| `feat/report` | **Mentor report** — share a colony's current status as plain text via the share sheet or clipboard | 4 |
| `feat/yearreview` | **Bee year review** — a per-year summary of inspections, harvest, treatments and colonies, shareable | 5 |

Finding 6 is left for a later pass.
