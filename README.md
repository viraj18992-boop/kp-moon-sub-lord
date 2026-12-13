# KP Moon sub lord

A single-page web app that shows the Moon's Krishnamurti Paddhati (KP) lords in real time: sign lord, star lord, sub lord and sub-sub lord, updated every second.

## Features

- Live Moon position with a zodiac dial, the 9 subs of the current nakshatra and the sub-subs of the current sub
- Countdown to the next sub lord change and a list of changes in the next 24 hours
- KP ruling planets (Lagna and Moon sign/star/sub lords, day lord from local sunrise, Rahu/Ketu as agents) for a chosen place
- Forecast calendar: every Moon sub lord period for any date, from 24 hours to 7 days, with highlight and copy
- KP or Lahiri ayanamsa; all dates in dd/mm/yyyy

## Method

- Moon longitude: Meeus' lunar theory (ELP-2000/82, 60 periodic terms, about 10″ accuracy), in Terrestrial Time with an estimated ΔT
- KP ayanamsa: 22°21′50″ at 1900 Jan 0.5, advanced by IAU 2006 precession
- Subs: each 13°20′ nakshatra divided in Vimshottari proportion, split at sign boundaries into the standard 249-sub table

Near a boundary, allow a minute or two of difference against other KP software.

## Run it

Open `index.html` in a browser. There is no build step and no dependency.

## Tests

```
node --test tests/*.test.mjs
```

The GitHub Actions workflow in `.github/workflows/pages.yml` runs these tests on every push and pull request, then deploys `index.html` and `vendor/` to GitHub Pages from `main`.
