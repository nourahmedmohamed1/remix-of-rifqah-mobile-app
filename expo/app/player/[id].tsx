import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, FilterChips, PillButton } from "@/components/rifqah-ui";
import { Text } from "@/components/ui/Text";
import { formatDurationAr } from "@/lib/format-ar";
import { useRifqahStore } from "@/lib/store";
import { strings } from "@/lib/strings-ar";
import { buildWaveformBars } from "@/lib/telegram";
import { useBrandColors, useThemeColors } from "@/lib/theme";

const SPEEDS = [0.75, 1, 1.25, 1.5] as const;
const SLEEP_OPTIONS = ["إيقاف", "١٠ د", "٢٠ د", "٣٠ د", "٦٠ د", "نهاية الدرس"] as const;

export default function PlayerScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const brand = useBrandColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { lessons, sheikhs, userData, setPlaybackPosition } = useRifqahStore();

  const lesson = lessons.find((l) => l.id === id);
  const sheikhName = lesson ? sheikhs.find((s) => s.id === lesson.sheikhId)?.name ?? "" : "";
  const totalSeconds = Math.max(120, lesson?.durationSeconds ?? 120);

  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(lesson ? userData.playbackSecondsByLessonId[lesson.id] ?? 0 : 0);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [sleepTimer, setSleepTimer] = useState<(typeof SLEEP_OPTIONS)[number]>("إيقاف");

  const speed = SPEEDS[speedIndex];
  const bars = buildWaveformBars(lesson?.id ?? "rifqah", 32);

  useEffect(() => {
    if (!playing || !lesson) return;
    const interval = setInterval(() => {
      setPosition((prev) => {
        const next = Math.min(totalSeconds, prev + speed);
        if (Math.floor(next) % 5 === 0) setPlaybackPosition(lesson.id, next);
        if (next >= totalSeconds) {
          setPlaying(false);
          setPlaybackPosition(lesson.id, 0);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [playing, lesson, totalSeconds, speed, setPlaybackPosition]);

  const togglePlay = () => {
    if (lesson && playing) {
      setPlaybackPosition(lesson.id, position);
    }
    setPlaying((p) => !p);
  };

  const seekBy = (delta: number) => {
    if (!lesson) return;
    const next = Math.max(0, Math.min(totalSeconds, position + delta));
    setPosition(next);
    setPlaybackPosition(lesson.id, next);
  };

  if (!lesson) {
    return (
      <View className="flex-1 bg-background px-5" style={{ paddingTop: insets.top + 16 }}>
        <BackButton label={strings.common.back} onPress={() => router.back()} />
        <Text className="mt-6 text-right text-muted-foreground">{strings.common.empty}</Text>
      </View>
    );
  }

  const ratio = Math.max(0, Math.min(1, position / totalSeconds));

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: insets.top + (Platform.OS === "ios" ? 12 : 16),
          paddingBottom: insets.bottom + 32,
          gap: 20,
        }}
      >
        <BackButton label={strings.common.back} onPress={() => router.back()} />

        {/* Header card */}
        <View className="items-end gap-2 rounded-hero px-6 py-7" style={{ backgroundColor: colors.primary }}>
          <Text variant="caption" style={{ color: "rgba(255,255,255,0.8)" }}>
            {strings.player.title}
          </Text>
          <Text variant="title" weight="bold" className="text-right" style={{ color: "#FFFFFF" }}>
            {lesson.title}
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.86)" }}>{sheikhName}</Text>
        </View>

        {/* Interactive waveform seek bar */}
        <View className="gap-3 rounded-hero bg-card px-5 py-6">
          <View className="flex-row items-center justify-between gap-[3px]" style={{ height: 56 }}>
            {bars.map((height, index) => {
              const barRatio = index / Math.max(1, bars.length - 1);
              const active = barRatio <= ratio;
              return (
                <Pressable
                  key={index}
                  onPress={() => {
                    const next = Math.round(barRatio * totalSeconds);
                    setPosition(next);
                    setPlaybackPosition(lesson.id, next);
                  }}
                  className="flex-1 items-center justify-center"
                  style={{ height: "100%" }}
                >
                  <View
                    className="w-full rounded-full"
                    style={{
                      height: Math.round(height * 48),
                      backgroundColor: active ? colors.primary : brand.paleTeal,
                    }}
                  />
                </Pressable>
              );
            })}
          </View>
          <View className="flex-row justify-between">
            <Text variant="caption" className="text-muted-foreground">
              {formatDurationAr(position)}
            </Text>
            <Text variant="caption" className="text-muted-foreground">
              {formatDurationAr(totalSeconds)}
            </Text>
          </View>

          {/* Playback controls */}
          <View className="mt-2 flex-row-reverse items-center justify-center gap-3">
            <PillButton label={strings.player.rewind15} tone="teal" onPress={() => seekBy(-15)} />
            <PillButton
              label={playing ? strings.player.pause : strings.player.play}
              tone="gold"
              onPress={togglePlay}
            />
            <PillButton label={strings.player.forward15} tone="teal" onPress={() => seekBy(15)} />
          </View>
        </View>

        {/* Speed */}
        <View className="gap-2 rounded-card bg-card px-5 py-4">
          <View className="flex-row-reverse items-center justify-between">
            <Text weight="bold">{strings.player.speed}</Text>
            <PillButton
              label={`${speed}x`}
              tone="outline"
              onPress={() => setSpeedIndex((i) => (i + 1) % SPEEDS.length)}
            />
          </View>
        </View>

        {/* Sleep timer */}
        <View className="gap-3 rounded-card bg-card px-5 py-4">
          <Text weight="bold" className="text-right">
            {strings.player.sleepTimer}
          </Text>
          <FilterChips options={SLEEP_OPTIONS} selected={sleepTimer} onSelect={setSleepTimer} />
        </View>

        <Text variant="caption" className="text-center text-muted-foreground">
          {strings.player.sampleNotice}
        </Text>
      </ScrollView>
    </View>
  );
}
