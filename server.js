const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
// Set BUSINESS_TIME_ZONE to an IANA zone (for example, Europe/London).
const BUSINESS_TIME_ZONE = process.env.BUSINESS_TIME_ZONE || "UTC";
const PUBLIC_DIR = path.join(__dirname, "public");

function isWithinWorkingHours(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: BUSINESS_TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  const weekday = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(values.weekday);
  const minutes = Number(values.hour) * 60 + Number(values.minute);
  return weekday && minutes >= 9 * 60 && minutes < 17 * 60;
}

// Gate every page request according to the configured business timezone.
app.use((req, res, next) => {
  if (isWithinWorkingHours()) return next();

  res.status(503).send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>We’re currently closed</title><link rel="stylesheet" href="/styles.css"></head>
<body class="closed-page"><main class="closed-card"><span class="eyebrow">A little pause</span><h1>We’re currently closed.</h1>
<p>Our website is available Monday to Friday, from 9:00 to 17:00 (${BUSINESS_TIME_ZONE}). Please come back during those hours.</p>
<a class="button" href="/">Try again</a></main></body></html>`);
});

app.use(express.static(PUBLIC_DIR));

app.get("/", (req, res) => res.sendFile(path.join(PUBLIC_DIR, "index.html")));
app.get("/services", (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, "services.html")),
);
app.get("/contact", (req, res) =>
  res.sendFile(path.join(PUBLIC_DIR, "contact.html")),
);

app.use((req, res) =>
  res.status(404).sendFile(path.join(PUBLIC_DIR, "404.html")),
);

app.listen(PORT, () => {
  console.log(
    `Website running at http://localhost:${PORT} (business timezone: ${BUSINESS_TIME_ZONE})`,
  );
});
