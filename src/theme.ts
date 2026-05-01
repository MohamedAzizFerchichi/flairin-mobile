export const palette = {
  canvas: "#f4efe6",
  canvasMuted: "#eadfcf",
  surface: "#fffaf2",
  surfaceStrong: "#ffffff",
  surfaceTint: "#f7efe1",
  ink: "#122033",
  inkMuted: "#5f6978",
  inkSoft: "#8791a1",
  accent: "#f26a3d",
  accentStrong: "#da4f22",
  accentSoft: "#ffd8cb",
  sea: "#18736d",
  seaSoft: "#d8efeb",
  gold: "#b8801b",
  line: "rgba(18, 32, 51, 0.10)",
  lineStrong: "rgba(18, 32, 51, 0.18)",
  overlay: "rgba(18, 32, 51, 0.42)",
  white: "#ffffff",
  danger: "#d94f70",
  success: "#2b8a64",
};

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const radii = {
  sm: 14,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
};

export const layout = {
  maxContentWidth: 1080,
  maxReadingWidth: 860,
  maxAuthWidth: 560,
};

export const shadows = {
  soft: {
    shadowColor: "#122033",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  card: {
    shadowColor: "#122033",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const gradients = {
  hero: ["#102033", "#16404b", "#f26a3d"] as const,
  panel: ["#fffaf2", "#f7efe1"] as const,
  accent: ["#f26a3d", "#ff8f61"] as const,
  overlay: ["transparent", "rgba(18, 32, 51, 0.72)"] as const,
};

export function getHorizontalPadding(width: number) {
  if (width >= 1200) {
    return 48;
  }

  if (width >= 768) {
    return 32;
  }

  return 20;
}

export function getContentWidth(width: number, maxWidth = layout.maxContentWidth) {
  return Math.min(width - getHorizontalPadding(width) * 2, maxWidth);
}

export function getAuthWidth(width: number) {
  return Math.min(width - getHorizontalPadding(width) * 2, layout.maxAuthWidth);
}

export function getExploreColumns(width: number) {
  if (width >= 1100) {
    return 4;
  }

  if (width >= 760) {
    return 3;
  }

  return 2;
}

export function getCreatorColumns(width: number) {
  if (width >= 1100) {
    return 4;
  }

  if (width >= 760) {
    return 3;
  }

  return 2;
}

export function formatMetric(value: number) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }

  return String(value);
}
