import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { appConfig, isAdminEmail, type CityCoordinates } from "./app-config";
import { generateSalt, hashWithSalt, isValidPin, verifySaltedHash } from "./auth";
import {
  defaultReminders,
  emptyUserData,
  lessons as seedLessons,
  series as seedSeries,
  sheikhs as seedSheikhs,
  type Lesson,
  type LessonSourceType,
  type LessonTopic,
  type Playlist,
  type Profile,
  type Reminder,
  type Series,
  type Sheikh,
  type UserData,
} from "./content";

export type FontSizeOption = "small" | "medium" | "large";
export type ThemePreference = "light" | "dark" | "system";

export interface AppSettings {
  theme: ThemePreference;
  fontSize: FontSizeOption;
  cityId: string;
  hijriOffset: number; // -2 .. +2
}

interface PersistedState {
  hasSeenCover: boolean;
  accounts: Profile[];
  activeEmail: string | null;
  userData: UserData;
  reminders: Reminder[];
  settings: AppSettings;
  customSheikhs: Sheikh[];
  customSeries: Series[];
  customLessons: Lesson[];
}

const STORAGE_KEY = "rifqah_state_v1";

function buildDefaultAdminProfile(): Profile {
  return {
    name: appConfig.defaultAdminAccount.name,
    email: appConfig.defaultAdminAccount.email,
    gender: appConfig.defaultAdminAccount.gender,
    passwordHash: hashWithSalt(appConfig.defaultAdminAccount.password, "rifqah_admin_seed"),
    childNames: [],
    parentPinHash: null,
    isAdmin: true,
  };
}

function ensureAdminAccount(accounts: Profile[]): Profile[] {
  const adminEmail = appConfig.defaultAdminAccount.email.toLowerCase();
  if (accounts.some((a) => a.email.toLowerCase() === adminEmail)) {
    return accounts.map((a) =>
      a.email.toLowerCase() === adminEmail ? { ...a, isAdmin: true } : a,
    );
  }
  return [buildDefaultAdminProfile(), ...accounts];
}

const defaultSettings: AppSettings = {
  theme: "light",
  fontSize: "medium",
  cityId: appConfig.defaultPrayerCity,
  hijriOffset: 0,
};

const initialPersistedState: PersistedState = {
  hasSeenCover: false,
  accounts: [buildDefaultAdminProfile()],
  activeEmail: null,
  userData: emptyUserData,
  reminders: defaultReminders,
  settings: defaultSettings,
  customSheikhs: [],
  customSeries: [],
  customLessons: [],
};

export interface AddLessonInput {
  sheikhName: string;
  seriesTitle: string;
  title: string;
  topic: LessonTopic;
  sourceType: LessonSourceType;
  telegramUrl?: string | null;
  mediaUri?: string | null;
  mediaFileName?: string | null;
  durationSeconds?: number;
}

export interface RifqahStoreValue {
  ready: boolean;
  hasSeenCover: boolean;
  profile: Profile | null;
  isAdmin: boolean;
  gender: "woman" | "man";
  /** Picks feminine wording for female accounts (default) and masculine for male accounts. */
  g: (feminine: string, masculine: string) => string;

  sheikhs: Sheikh[];
  series: Series[];
  lessons: Lesson[];
  userData: UserData;
  reminders: Reminder[];
  settings: AppSettings;
  city: CityCoordinates;
  fontScale: number;

  markCoverSeen: () => void;
  signUp: (name: string, email: string, password: string, gender: "woman" | "man") => { ok: true; isAdmin: boolean } | { ok: false; error: string };
  signIn: (email: string, password: string) => { ok: true; isAdmin: boolean } | { ok: false; error: string };
  signOut: () => void;
  deleteLocalAccount: (email?: string) => void;

  toggleFollowSheikh: (sheikhId: string) => void;
  toggleSavedLesson: (lessonId: string) => void;
  toggleListenedLesson: (lessonId: string) => void;
  setLessonNote: (lessonId: string, note: string) => void;
  setPlaybackPosition: (lessonId: string, seconds: number) => void;
  markLessonOpened: (lessonId: string) => void;
  setMushafPosition: (page: number) => void;

  createPlaylist: (name: string) => void;
  renamePlaylist: (playlistId: string, name: string) => void;
  deletePlaylist: (playlistId: string) => void;
  toggleLessonInPlaylist: (playlistId: string, lessonId: string) => void;

  updateReminder: (id: string, patch: Partial<Pick<Reminder, "enabled" | "time" | "offsetMinutes">>) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;

  addChildName: (name: string) => void;
  removeChildName: (name: string) => void;
  setParentPin: (pin: string) => boolean;
  verifyParentPin: (pin: string) => boolean;

  addLesson: (input: AddLessonInput) => Lesson;
  deleteLesson: (lessonId: string) => void;
  customLessons: Lesson[];
}

const RifqahStoreContext = createContext<RifqahStoreValue | null>(null);

export function RifqahStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialPersistedState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw) as Partial<PersistedState>;
        setState({
          hasSeenCover: Boolean(parsed.hasSeenCover),
          accounts: ensureAdminAccount(Array.isArray(parsed.accounts) ? parsed.accounts : []),
          activeEmail: parsed.activeEmail ?? null,
          userData: { ...emptyUserData, ...(parsed.userData ?? {}) },
          reminders: Array.isArray(parsed.reminders) && parsed.reminders.length > 0 ? parsed.reminders : defaultReminders,
          settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
          customSheikhs: Array.isArray(parsed.customSheikhs) ? parsed.customSheikhs : [],
          customSeries: Array.isArray(parsed.customSeries) ? parsed.customSeries : [],
          customLessons: Array.isArray(parsed.customLessons) ? parsed.customLessons : [],
        });
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [ready, state]);

  useEffect(() => {
    if (!ready) return;
    try {
      colorScheme.set(state.settings.theme);
    } catch {
      // Ignore if platform store rejects early update
    }
  }, [ready, state.settings.theme]);

  const profile = useMemo(
    () => state.accounts.find((acc) => acc.email.toLowerCase() === state.activeEmail?.toLowerCase()) ?? null,
    [state.accounts, state.activeEmail],
  );

  const isAdmin = Boolean(profile && (profile.isAdmin || isAdminEmail(profile.email)));
  const gender: "woman" | "man" = profile?.gender ?? "woman";

  const g = useCallback(
    (feminine: string, masculine: string) => (gender === "man" ? masculine : feminine),
    [gender],
  );

  const allSheikhs = useMemo(() => [...seedSheikhs, ...state.customSheikhs], [state.customSheikhs]);
  const allSeries = useMemo(() => [...seedSeries, ...state.customSeries], [state.customSeries]);
  const allLessons = useMemo(() => [...state.customLessons, ...seedLessons], [state.customLessons]);

  const city = useMemo(
    () => appConfig.cities.find((c) => c.id === state.settings.cityId) ?? appConfig.cities[0],
    [state.settings.cityId],
  );

  const fontScale = state.settings.fontSize === "small" ? 0.92 : state.settings.fontSize === "large" ? 1.14 : 1;

  const markCoverSeen = useCallback(() => {
    setState((prev) => ({ ...prev, hasSeenCover: true }));
  }, []);

  const signUp = useCallback(
    (name: string, email: string, password: string, selectedGender: "woman" | "man") => {
      const normalized = email.trim().toLowerCase();
      const exists = state.accounts.some((a) => a.email.toLowerCase() === normalized);
      if (exists) {
        return { ok: false as const, error: "يوجد حساب مسجّل بهذا البريد الإلكتروني بالفعل." };
      }
      const newProfile: Profile = {
        name: name.trim(),
        email: normalized,
        gender: selectedGender,
        passwordHash: hashWithSalt(password, generateSalt()),
        childNames: [],
        parentPinHash: null,
        isAdmin: isAdminEmail(normalized),
      };
      setState((prev) => ({
        ...prev,
        hasSeenCover: true,
        accounts: [...prev.accounts, newProfile],
        activeEmail: normalized,
      }));
      return { ok: true as const, isAdmin: Boolean(newProfile.isAdmin) };
    },
    [state.accounts],
  );

  const signIn = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const account = state.accounts.find((a) => a.email.toLowerCase() === normalized);
      if (!account || !verifySaltedHash(password, account.passwordHash)) {
        return { ok: false as const, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة." };
      }
      setState((prev) => ({
        ...prev,
        hasSeenCover: true,
        activeEmail: account.email,
      }));
      return { ok: true as const, isAdmin: Boolean(account.isAdmin || isAdminEmail(account.email)) };
    },
    [state.accounts],
  );

  const signOut = useCallback(() => {
    setState((prev) => ({ ...prev, activeEmail: null }));
  }, []);

  const deleteLocalAccount = useCallback((email?: string) => {
    setState((prev) => {
      const target = (email ?? prev.activeEmail)?.toLowerCase();
      if (!target) {
        return { ...prev, accounts: [], activeEmail: null };
      }
      return {
        ...prev,
        accounts: prev.accounts.filter((a) => a.email.toLowerCase() !== target),
        activeEmail: prev.activeEmail?.toLowerCase() === target ? null : prev.activeEmail,
      };
    });
  }, []);

  const toggleFollowSheikh = useCallback((sheikhId: string) => {
    setState((prev) => {
      const exists = prev.userData.followedSheikhIds.includes(sheikhId);
      return {
        ...prev,
        userData: {
          ...prev.userData,
          followedSheikhIds: exists
            ? prev.userData.followedSheikhIds.filter((id) => id !== sheikhId)
            : [...prev.userData.followedSheikhIds, sheikhId],
        },
      };
    });
  }, []);

  const toggleSavedLesson = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.userData.savedLessonIds.includes(lessonId);
      return {
        ...prev,
        userData: {
          ...prev.userData,
          savedLessonIds: exists
            ? prev.userData.savedLessonIds.filter((id) => id !== lessonId)
            : [lessonId, ...prev.userData.savedLessonIds],
        },
      };
    });
  }, []);

  const toggleListenedLesson = useCallback((lessonId: string) => {
    setState((prev) => {
      const exists = prev.userData.listenedLessonIds.includes(lessonId);
      return {
        ...prev,
        userData: {
          ...prev.userData,
          listenedLessonIds: exists
            ? prev.userData.listenedLessonIds.filter((id) => id !== lessonId)
            : [lessonId, ...prev.userData.listenedLessonIds],
        },
      };
    });
  }, []);

  const setLessonNote = useCallback((lessonId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      userData: {
        ...prev.userData,
        notesByLessonId: { ...prev.userData.notesByLessonId, [lessonId]: note },
      },
    }));
  }, []);

  const setPlaybackPosition = useCallback((lessonId: string, seconds: number) => {
    setState((prev) => ({
      ...prev,
      userData: {
        ...prev.userData,
        playbackSecondsByLessonId: {
          ...prev.userData.playbackSecondsByLessonId,
          [lessonId]: Math.max(0, Math.floor(seconds)),
        },
      },
    }));
  }, []);

  const markLessonOpened = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      userData: { ...prev.userData, lastOpenedLessonId: lessonId },
    }));
  }, []);

  const setMushafPosition = useCallback((page: number) => {
    setState((prev) => ({
      ...prev,
      userData: { ...prev.userData, mushafPosition: Math.max(1, Math.min(604, page)) },
    }));
  }, []);

  const createPlaylist = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: Playlist = { id: `pl-${Date.now()}`, name: trimmed, lessonIds: [] };
    setState((prev) => ({
      ...prev,
      userData: { ...prev.userData, playlists: [item, ...prev.userData.playlists] },
    }));
  }, []);

  const renamePlaylist = useCallback((playlistId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      userData: {
        ...prev.userData,
        playlists: prev.userData.playlists.map((p) => (p.id === playlistId ? { ...p, name: trimmed } : p)),
      },
    }));
  }, []);

  const deletePlaylist = useCallback((playlistId: string) => {
    setState((prev) => ({
      ...prev,
      userData: {
        ...prev.userData,
        playlists: prev.userData.playlists.filter((p) => p.id !== playlistId),
      },
    }));
  }, []);

  const toggleLessonInPlaylist = useCallback((playlistId: string, lessonId: string) => {
    setState((prev) => ({
      ...prev,
      userData: {
        ...prev.userData,
        playlists: prev.userData.playlists.map((p) => {
          if (p.id !== playlistId) return p;
          const exists = p.lessonIds.includes(lessonId);
          return {
            ...p,
            lessonIds: exists ? p.lessonIds.filter((id) => id !== lessonId) : [...p.lessonIds, lessonId],
          };
        }),
      },
    }));
  }, []);

  const updateReminder = useCallback(
    (id: string, patch: Partial<Pick<Reminder, "enabled" | "time" | "offsetMinutes">>) => {
      setState((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      }));
    },
    [],
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const addChildName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => {
        if (acc.email.toLowerCase() !== prev.activeEmail?.toLowerCase()) return acc;
        if (acc.childNames.includes(trimmed)) return acc;
        return { ...acc, childNames: [...acc.childNames, trimmed] };
      }),
    }));
  }, []);

  const removeChildName = useCallback((name: string) => {
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => {
        if (acc.email.toLowerCase() !== prev.activeEmail?.toLowerCase()) return acc;
        return { ...acc, childNames: acc.childNames.filter((n) => n !== name) };
      }),
    }));
  }, []);

  const setParentPin = useCallback((pin: string) => {
    if (!isValidPin(pin)) return false;
    const hashed = hashWithSalt(pin, generateSalt());
    setState((prev) => ({
      ...prev,
      accounts: prev.accounts.map((acc) => {
        if (acc.email.toLowerCase() !== prev.activeEmail?.toLowerCase()) return acc;
        return { ...acc, parentPinHash: hashed };
      }),
    }));
    return true;
  }, []);

  const verifyParentPin = useCallback(
    (pin: string) => {
      if (!profile?.parentPinHash) return true;
      return verifySaltedHash(pin, profile.parentPinHash);
    },
    [profile],
  );

  const addLesson = useCallback(
    (input: AddLessonInput): Lesson => {
      const sheikhTrimmed = input.sheikhName.trim();
      const seriesTrimmed = input.seriesTitle.trim();
      const existingSheikh = [...seedSheikhs, ...state.customSheikhs].find(
        (s) => s.name.trim() === sheikhTrimmed,
      );
      const sheikhId = existingSheikh?.id ?? `sheikh-custom-${Date.now()}`;
      const newSheikh: Sheikh | null = existingSheikh ? null : { id: sheikhId, name: sheikhTrimmed };

      const existingSeries = [...seedSeries, ...state.customSeries].find(
        (s) => s.sheikhId === sheikhId && s.title.trim() === seriesTrimmed,
      );
      const seriesId = existingSeries?.id ?? `series-custom-${Date.now()}`;
      const newSeries: Series | null = existingSeries
        ? null
        : { id: seriesId, sheikhId, title: seriesTrimmed, topic: input.topic };

      const lesson: Lesson = {
        id: `lesson-custom-${Date.now()}`,
        sheikhId,
        seriesId,
        title: input.title.trim(),
        topic: input.topic,
        durationSeconds: input.durationSeconds ?? 120,
        telegramUrl: input.telegramUrl?.trim() || null,
        audioAsset: input.sourceType === "audio" ? input.mediaUri?.trim() || "local-audio-placeholder" : null,
        mediaUri: input.mediaUri?.trim() || null,
        mediaFileName: input.mediaFileName?.trim() || null,
        sourceType: input.sourceType,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        customSheikhs: newSheikh ? [...prev.customSheikhs, newSheikh] : prev.customSheikhs,
        customSeries: newSeries ? [...prev.customSeries, newSeries] : prev.customSeries,
        customLessons: [lesson, ...prev.customLessons],
      }));
      return lesson;
    },
    [state.customSheikhs, state.customSeries],
  );

  const deleteLesson = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      customLessons: prev.customLessons.filter((l) => l.id !== lessonId),
      userData: {
        ...prev.userData,
        savedLessonIds: prev.userData.savedLessonIds.filter((id) => id !== lessonId),
        listenedLessonIds: prev.userData.listenedLessonIds.filter((id) => id !== lessonId),
        lastOpenedLessonId: prev.userData.lastOpenedLessonId === lessonId ? null : prev.userData.lastOpenedLessonId,
      },
    }));
  }, []);

  const value = useMemo<RifqahStoreValue>(
    () => ({
      ready,
      hasSeenCover: state.hasSeenCover,
      profile,
      isAdmin,
      gender,
      g,
      sheikhs: allSheikhs,
      series: allSeries,
      lessons: allLessons,
      customLessons: state.customLessons,
      userData: state.userData,
      reminders: state.reminders,
      settings: state.settings,
      city,
      fontScale,
      markCoverSeen,
      signUp,
      signIn,
      signOut,
      deleteLocalAccount,
      toggleFollowSheikh,
      toggleSavedLesson,
      toggleListenedLesson,
      setLessonNote,
      setPlaybackPosition,
      markLessonOpened,
      setMushafPosition,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      toggleLessonInPlaylist,
      updateReminder,
      updateSettings,
      addChildName,
      removeChildName,
      setParentPin,
      verifyParentPin,
      addLesson,
      deleteLesson,
    }),
    [
      ready,
      state.hasSeenCover,
      state.customLessons,
      state.userData,
      state.reminders,
      state.settings,
      profile,
      isAdmin,
      gender,
      g,
      allSheikhs,
      allSeries,
      allLessons,
      city,
      fontScale,
      markCoverSeen,
      signUp,
      signIn,
      signOut,
      deleteLocalAccount,
      toggleFollowSheikh,
      toggleSavedLesson,
      toggleListenedLesson,
      setLessonNote,
      setPlaybackPosition,
      markLessonOpened,
      setMushafPosition,
      createPlaylist,
      renamePlaylist,
      deletePlaylist,
      toggleLessonInPlaylist,
      updateReminder,
      updateSettings,
      addChildName,
      removeChildName,
      setParentPin,
      verifyParentPin,
      addLesson,
      deleteLesson,
    ],
  );

  return <RifqahStoreContext.Provider value={value}>{children}</RifqahStoreContext.Provider>;
}

export function useRifqahStore(): RifqahStoreValue {
  const ctx = useContext(RifqahStoreContext);
  if (!ctx) throw new Error("useRifqahStore must be used inside RifqahStoreProvider");
  return ctx;
}
