# Rifqah content files

These files contain clearly marked placeholders only. Replace them with content from trusted sources; do not add Quran text, adhkar, hadith, or real scholar names until verified.

- `sheikhs.json`: `id` is the stable local key; `name` is the displayed teacher name.
- `series.json`: `id` is the stable key; `sheikhId` links to a teacher; `title` is the displayed series title; `topic` is `تفسير`, `سيرة`, or `other`.
- `lessons.json`: `id` is the stable key; `sheikhId` and `seriesId` link to the teacher and series; `title` is the lesson title; `topic` uses the same values; `durationSeconds` is zero until a verified duration is supplied; `telegramUrl` is null until a public lesson link is supplied; `audioAsset` is null until a bundled audio path is supplied; `createdAt` is null until a content date is supplied.

Counts such as a sheikh's lesson count are computed from lesson records and are not stored separately.
