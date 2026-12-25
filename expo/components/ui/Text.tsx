import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "@/lib/utils";
import { typography } from "@/lib/theme";

interface TextProps extends RNTextProps {
  variant?: "default" | "title" | "subtitle" | "caption";
  weight?: "regular" | "medium" | "bold";
}

const variantStyles = {
  default: "text-[17px] leading-[22px] text-foreground",
  title: "text-[28px] leading-[34px] font-bold text-foreground",
  subtitle: "text-[22px] leading-[28px] font-semibold text-foreground",
  caption: "text-[13px] leading-[18px] text-muted-foreground",
};

const fontByWeight = {
  regular: typography.regular,
  medium: typography.medium,
  bold: typography.bold,
};

export function Text({ variant = "default", weight, className, style, ...props }: TextProps) {
  const resolvedWeight = weight ?? (variant === "title" ? "bold" : variant === "subtitle" ? "medium" : "regular");
  return (
    <RNText
      className={cn(variantStyles[variant], className)}
      style={[{ fontFamily: fontByWeight[resolvedWeight] }, style]}
      {...props}
    />
  );
}
