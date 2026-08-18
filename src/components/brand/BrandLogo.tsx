import { SvgXml } from "react-native-svg";
import { useColorScheme } from "@/core/theme/runtime";

const MARK_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="55 45 130 100">
  <defs>
    <linearGradient id="brandCyanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
  </defs>
  <path d="M 60,50 L 60,140 L 120,140 L 120,112 L 88,112 L 88,50 Z" fill="#4F46E5" />
  <circle cx="135" cy="95" r="33" fill="none" stroke="url(#brandCyanGrad)" stroke-width="24" opacity="0.9" />
</svg>`;

const WORDMARK_LIGHT_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 200">
  <defs>
    <linearGradient id="brandCyanGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#06B6D4" />
      <stop offset="100%" stop-color="#0284C7" />
    </linearGradient>
  </defs>
  <path d="M 60,50 L 60,140 L 120,140 L 120,112 L 88,112 L 88,50 Z" fill="#4F46E5" />
  <circle cx="135" cy="95" r="33" fill="none" stroke="url(#brandCyanGrad2)" stroke-width="24" opacity="0.9" />
  <text x="210" y="118" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="76" font-weight="700" fill="#111827" letter-spacing="-1.5">Life OS</text>
</svg>`;

const WORDMARK_DARK_XML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 200">
  <defs>
    <linearGradient id="brandCyanGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#22D3EE" />
      <stop offset="100%" stop-color="#38BDF8" />
    </linearGradient>
  </defs>
  <path d="M 60,50 L 60,140 L 120,140 L 120,112 L 88,112 L 88,50 Z" fill="#818CF8" />
  <circle cx="135" cy="95" r="33" fill="none" stroke="url(#brandCyanGrad3)" stroke-width="24" opacity="0.9" />
  <text x="210" y="118" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="76" font-weight="700" fill="#ffffff" letter-spacing="-1.5">Life OS</text>
</svg>`;

type BrandLogoProps =
  | {
      variant: "mark";
      size?: number;
      color?: never;
    }
  | {
      variant: "wordmark";
      width: number;
      height: number;
      color?: "auto" | "light" | "dark";
    };

export function BrandLogo(props: BrandLogoProps) {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";

  if (props.variant === "mark") {
    const size = props.size ?? 32;
    return (
      <SvgXml
        xml={MARK_XML}
        width={size}
        height={size}
        preserveAspectRatio="xMidYMid meet"
        accessibilityLabel="Life OS logo"
      />
    );
  }

  const color = props.color ?? "auto";
  const xml =
    color === "dark" || (color === "auto" && isDark)
      ? WORDMARK_DARK_XML
      : WORDMARK_LIGHT_XML;

  return (
    <SvgXml
      xml={xml}
      width={props.width}
      height={props.height}
      preserveAspectRatio="xMidYMid meet"
      accessibilityLabel="Life OS"
    />
  );
}
