import { strings } from "./strings-ar";

export const tabs = [
  { name: "index", title: strings.tabs.home, sf: "house", selectedSf: "house.fill", md: "home", web: "home" },
  { name: "sheikhs", title: strings.tabs.sheikhs, sf: "person.3", selectedSf: "person.3.fill", md: "groups", web: "groups" },
  { name: "reminders", title: strings.tabs.reminders, sf: "bell", selectedSf: "bell.fill", md: "notifications", web: "notifications" },
  { name: "account", title: strings.tabs.account, sf: "person.crop.circle", selectedSf: "person.crop.circle.fill", md: "account_circle", web: "account_circle" },
] as const;

export const tabAccent = "#2C5950";
export const tabAccentTint = "#DEEBE8";