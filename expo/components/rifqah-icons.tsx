import Svg, { Circle, Line, Path, Polygon, Polyline, Rect } from "react-native-svg";

export type RifqahIconName =
  | "search"
  | "book"
  | "users"
  | "heart"
  | "sparkles"
  | "star"
  | "play"
  | "pause"
  | "telegram"
  | "mic"
  | "video"
  | "shield"
  | "chevronLeft"
  | "chevronRight"
  | "trash"
  | "plus"
  | "bell"
  | "lock"
  | "check"
  | "upload"
  | "bookmark"
  | "share"
  | "sun"
  | "moon"
  | "logout"
  | "quran"
  | "eye"
  | "home"
  | "user";

interface IconProps {
  name: RifqahIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function RifqahIcon({ name, size = 22, color = "#2C5950", strokeWidth = 2 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "search" && (
        <>
          <Circle cx="11" cy="11" r="7" {...common} />
          <Line x1="16.5" y1="16.5" x2="21" y2="21" {...common} />
        </>
      )}
      {name === "book" && (
        <>
          <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" {...common} />
          <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" {...common} />
        </>
      )}
      {name === "quran" && (
        <>
          <Path d="M2 5c2.5-1 5-1 7.5 0S14 6 16.5 5 20 4 22 5v14c-2-1-3.5-1-5.5 0S12 20 9.5 19 4.5 18 2 19V5z" {...common} />
          <Line x1="12" y1="6" x2="12" y2="19" {...common} />
        </>
      )}
      {name === "users" && (
        <>
          <Path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" {...common} />
          <Circle cx="9" cy="7" r="4" {...common} />
          <Path d="M22 21v-2a4 4 0 0 0-3-3.87" {...common} />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" {...common} />
        </>
      )}
      {name === "heart" && (
        <Path
          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
          {...common}
        />
      )}
      {name === "sparkles" && (
        <>
          <Path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" {...common} />
          <Line x1="19" y1="3" x2="19" y2="6" {...common} />
          <Line x1="17.5" y1="4.5" x2="20.5" y2="4.5" {...common} />
        </>
      )}
      {name === "star" && (
        <Polygon
          points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
          {...common}
        />
      )}
      {name === "play" && <Polygon points="6 4 20 12 6 20 6 4" fill={color} stroke={color} strokeWidth={1.5} strokeLinejoin="round" />}
      {name === "pause" && (
        <>
          <Rect x="6" y="4" width="4" height="16" rx="1" fill={color} />
          <Rect x="14" y="4" width="4" height="16" rx="1" fill={color} />
        </>
      )}
      {name === "telegram" && (
        <>
          <Line x1="22" y1="2" x2="11" y2="13" {...common} />
          <Polygon points="22 2 15 22 11 13 2 9 22 2" {...common} />
        </>
      )}
      {name === "mic" && (
        <>
          <Rect x="9" y="2" width="6" height="12" rx="3" {...common} />
          <Path d="M19 10v2a7 7 0 0 1-14 0v-2" {...common} />
          <Line x1="12" y1="19" x2="12" y2="22" {...common} />
          <Line x1="8" y1="22" x2="16" y2="22" {...common} />
        </>
      )}
      {name === "video" && (
        <>
          <Polygon points="23 7 16 12 23 17 23 7" {...common} />
          <Rect x="1" y="5" width="15" height="14" rx="2.5" {...common} />
        </>
      )}
      {name === "shield" && (
        <>
          <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...common} />
          <Polyline points="9 12 11 14 15 10" {...common} />
        </>
      )}
      {name === "chevronLeft" && <Polyline points="15 18 9 12 15 6" {...common} />}
      {name === "chevronRight" && <Polyline points="9 18 15 12 9 6" {...common} />}
      {name === "trash" && (
        <>
          <Polyline points="3 6 5 6 21 6" {...common} />
          <Path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" {...common} />
          <Path d="M10 11v6M14 11v6" {...common} />
          <Path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" {...common} />
        </>
      )}
      {name === "plus" && (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" {...common} />
          <Line x1="5" y1="12" x2="19" y2="12" {...common} />
        </>
      )}
      {name === "bell" && (
        <>
          <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" {...common} />
          <Path d="M13.73 21a2 2 0 0 1-3.46 0" {...common} />
        </>
      )}
      {name === "lock" && (
        <>
          <Rect x="3" y="11" width="18" height="11" rx="2" {...common} />
          <Path d="M7 11V7a5 5 0 0 1 10 0v4" {...common} />
        </>
      )}
      {name === "check" && <Polyline points="20 6 9 17 4 12" {...common} />}
      {name === "upload" && (
        <>
          <Path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" {...common} />
          <Polyline points="17 8 12 3 7 8" {...common} />
          <Line x1="12" y1="3" x2="12" y2="15" {...common} />
        </>
      )}
      {name === "bookmark" && (
        <Path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" {...common} />
      )}
      {name === "share" && (
        <>
          <Circle cx="18" cy="5" r="3" {...common} />
          <Circle cx="6" cy="12" r="3" {...common} />
          <Circle cx="18" cy="19" r="3" {...common} />
          <Line x1="8.59" y1="13.51" x2="15.42" y2="17.49" {...common} />
          <Line x1="15.41" y1="6.51" x2="8.59" y2="10.49" {...common} />
        </>
      )}
      {name === "sun" && (
        <>
          <Circle cx="12" cy="12" r="4" {...common} />
          <Path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" {...common} />
        </>
      )}
      {name === "moon" && (
        <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" {...common} />
      )}
      {name === "logout" && (
        <>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...common} />
          <Polyline points="16 17 21 12 16 7" {...common} />
          <Line x1="21" y1="12" x2="9" y2="12" {...common} />
        </>
      )}
      {name === "eye" && (
        <>
          <Path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" {...common} />
          <Circle cx="12" cy="12" r="3" {...common} />
        </>
      )}
      {name === "home" && (
        <>
          <Path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z" {...common} />
        </>
      )}
      {name === "user" && (
        <>
          <Circle cx="12" cy="8" r="4" {...common} />
          <Path d="M4.5 20a7.5 7.5 0 0 1 15 0" {...common} />
        </>
      )}
    </Svg>
  );
}
