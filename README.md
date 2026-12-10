# Acer Collector 🍁

**Live app: [acer-collector.vercel.app](https://acer-collector.vercel.app)**

A web app for Japanese maple (*Acer*) collectors. Catalogue your trees, look up cultivars, keep a care log with
repeating reminders, track a wishlist, and build a photo record of each tree through the seasons.

## Features

- **My collection**: log each tree with cultivar, species, how it's grown (container, in ground or bonsai), location, source, price, date acquired, height, graft status and notes. Search, filter and sort.
- **Cultivar library**: about 50 popular *A. palmatum*, dissectum, dwarf, variegated, coloured-bark, *A. japonicum* and *A. shirasawanum* cultivars. Each has its habit, size class, colour by season and notes. Picking a cultivar in any form fills in the species for you.
- **Acer Finder (Identify)**: a short picture quiz (leaf shape, tree shape, leaf colour by season, young-stem colour) that ranks library cultivars as likely matches and explains why. It gives suggestions, not a certain ID, and links to adding a match to the collection or wishlist.
- **Care log and reminders**: log watering, feeding, pruning, repotting, grafting and more. Set reminders that repeat every N days, for one tree or the whole collection. Marking a reminder done logs it and schedules the next one. Includes a seasonal guide.
- **Wishlist**: cultivars you're hunting for, with priority, target price and where to find them. "Got it!" moves a wishlist item into your collection.
- **Seasonal gallery**: photos tagged spring, summer, autumn or winter (detected from the date and your hemisphere). Each tree's page shows its year at a glance, and a full-screen viewer lets you browse them.
- **Weather and tree advice**: users set their town (or use their device location) to get a 7-day forecast from [Open-Meteo](https://open-meteo.com). The app gives advice for each tree for the next 3 days, based on how it's grown and how sun-sensitive its cultivar is: frost on new leaves, frozen pots and bonsai, heat and sun scorch, dry spells, heavy rain and strong wind. Open-Meteo's free API is for non-commercial use; switch to a paid Open-Meteo plan if the app starts earning money.
- **Backup and restore**: export everything, photos included, to one JSON file, and import it on another device.

## Where data lives

There is no server and no account. Everything is stored in the browser's **IndexedDB**, on the device you use the
app on. Photos are downscaled to at most 1600 px before they are saved. Clearing site data in your browser deletes
your collection, so download a backup from **Settings** regularly.

## Tech

Next.js (App Router) + TypeScript + Tailwind CSS. The app is configured as a **static export** (`output: "export"`),
so it builds to plain files with no server needed.

```
src/
  app/            pages: dashboard, collection, tree (?id=), cultivars, care, wishlist, gallery, settings
  components/     UI pieces: forms, lists, photo viewer
  lib/
    db.ts         IndexedDB wrapper (stores: trees, photos, care, reminders, wishlist)
    hooks.ts      live-updating React hooks over the DB
    cultivars.ts  cultivar reference data
    care.ts       care task types and seasonal tips
    backup.ts     export / import
    weather.ts    Open-Meteo forecast, place search, units
    advice.ts     weather → care advice rules for each tree
    identify.ts   Acer Finder traits and match scoring
```

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build      # static site in ./out
```

## Deploy

`npm run build` outputs a static site to `out/`. Host it anywhere:

- **Vercel / Netlify**: import the repo. The build command is `npm run build` and the output directory is `out`.
- **GitHub Pages**: publish the `out/` folder. If it is served from a sub-path such as `/acer-collector/`, set `basePath` in `next.config.ts`.
