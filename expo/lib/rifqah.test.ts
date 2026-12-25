import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { appConfig, isAdminEmail } from "./app-config.ts";
import { generateSalt, hashWithSalt, isValidPin, validateSignIn, validateSignUp, verifySaltedHash } from "./auth.ts";
import { formatArabicDigits, formatDurationAr } from "./format-ar.ts";
import { getUpcomingFastingReminderDates, gregorianToHijri } from "./hijri.ts";
import { calculateEgyptianPrayerTimes } from "./prayer-times.ts";
import { normalizeArabic } from "./search.ts";
import { buildWaveformBars, parseTelegramUrl } from "./telegram.ts";
import { parseYouTubeUrl } from "./youtube.ts";

describe("Arabic search normalization", () => {
  it("strips tashkeel/tatweel and normalizes hamza, ta marbuta, and alif maqsura", () => {
    assert.equal(normalizeArabic("أَحمـدُ"), "احمد");
    assert.equal(normalizeArabic("إِبْرَاهِيم"), "ابراهيم");
    assert.equal(normalizeArabic("سِيرَةٌ"), "سيره");
    assert.equal(normalizeArabic("مُوسَى"), "موسي");
  });
});

describe("Auth hashing and validation", () => {
  it("verifies salted password hashes", () => {
    const hash = hashWithSalt("secret123", generateSalt());
    assert.equal(verifySaltedHash("secret123", hash), true);
    assert.equal(verifySaltedHash("wrong", hash), false);
  });

  it("validates sign up and sign in inputs", () => {
    assert.ok(validateSignUp("أ", "bad", "123").name);
    assert.ok(validateSignUp("أ", "bad", "123").email);
    assert.ok(validateSignUp("أ", "bad", "123").password);
    assert.deepEqual(validateSignUp("نور", "nour@admin.com", "12345678"), {});
    assert.ok(validateSignIn("bad", "").email);
    assert.ok(validateSignIn("bad", "").password);
    assert.deepEqual(validateSignIn("nour@admin.com", "12345678"), {});
  });

  it("recognizes admin emails case-insensitively", () => {
    assert.equal(isAdminEmail("nour@admin.com"), true);
    assert.equal(isAdminEmail(" NOUR@ADMIN.COM "), true);
    assert.equal(isAdminEmail("user@example.com"), false);
  });

  it("validates 4-digit parent PIN", () => {
    assert.equal(isValidPin("1234"), true);
    assert.equal(isValidPin("12a4"), false);
    assert.equal(isValidPin("123"), false);
  });
});

describe("Arabic formatting", () => {
  it("formats digits and durations in Arabic-Indic numerals", () => {
    assert.equal(formatArabicDigits("12345"), "١٢٣٤٥");
    assert.equal(formatDurationAr(125), "٠٢:٠٥");
  });
});

describe("Prayer times and Hijri reminders", () => {
  it("computes Egyptian prayer times for Cairo in chronological order", () => {
    const times = calculateEgyptianPrayerTimes(new Date("2026-06-15T12:00:00Z"), appConfig.cities[0]);
    assert.ok(times.fajrMinutes < times.asrMinutes);
    assert.ok(times.asrMinutes < times.maghribMinutes);
  });

  it("generates upcoming Monday/Thursday and White Days reminders", () => {
    const hijri = gregorianToHijri(new Date(2026, 5, 15), 0);
    assert.ok(hijri.year >= 1440 && hijri.month >= 1 && hijri.month <= 12 && hijri.day >= 1 && hijri.day <= 30);
    const reminders = getUpcomingFastingReminderDates(new Date(2026, 5, 1), 30, 0);
    assert.ok(reminders.some((r) => r.reason === "fasting-mon-thu"));
    assert.ok(reminders.some((r) => r.reason === "white-days"));
  });
});

describe("Telegram audio helpers", () => {
  it("parses public Telegram post URLs and builds embed link", () => {
    const parsed = parseTelegramUrl("https://t.me/rifqah_channel/42");
    assert.ok(parsed);
    assert.equal(parsed.isTelegram, true);
    assert.equal(parsed.channelName, "rifqah_channel");
    assert.equal(parsed.postId, "42");
    assert.equal(parsed.embedUrl, "https://t.me/rifqah_channel/42?embed=1");
  });

  it("generates deterministic normalized waveform bars", () => {
    const a = buildWaveformBars("lesson-1", 20);
    const b = buildWaveformBars("lesson-1", 20);
    assert.equal(a.length, 20);
    assert.deepEqual(a, b);
    assert.ok(a.every((v) => v >= 0.2 && v <= 1));
  });
});

describe("YouTube URL helper", () => {
  it("extracts video id and thumbnail from watch, youtu.be, and shorts links", () => {
    const watch = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s");
    assert.equal(watch?.videoId, "dQw4w9WgXcQ");
    assert.equal(watch?.thumbnailUrl, "https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg");

    const short = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ");
    assert.equal(short?.videoId, "dQw4w9WgXcQ");

    const shorts = parseYouTubeUrl("https://youtube.com/shorts/dQw4w9WgXcQ");
    assert.equal(shorts?.videoId, "dQw4w9WgXcQ");

    assert.equal(parseYouTubeUrl("not-a-url"), null);
  });
});
