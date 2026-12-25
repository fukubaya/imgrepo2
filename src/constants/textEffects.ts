import type { TextEffectCategory, TextEffectPreset } from "../types";

// プリセットカテゴリ定義
export const TEXT_EFFECT_CATEGORIES: Array<{
  value: "all" | TextEffectCategory;
  label: string;
}> = [
  { value: "all", label: "すべて" },
  { value: "telop", label: "テロップ" },
  { value: "pop", label: "ポップ" },
  { value: "neon", label: "ネオン" },
  { value: "chic", label: "シック" },
  { value: "basic", label: "基本" },
];

// テキスト効果プリセット
export const TEXT_EFFECT_PRESETS: Record<string, TextEffectPreset> = {
  // === 基本 ===
  normal: {
    name: "標準",
    category: "basic",
    shadow: null,
    stroke: null,
    strokeWidth: 0,
    fontWeight: "normal",
    fontStyle: "normal",
    textBackgroundColor: null,
  },

  shadow: {
    name: "ドロップシャドウ",
    category: "basic",
    shadow: {
      color: "#000000",
      blur: 5,
      offsetX: 5,
      offsetY: 5,
    },
    stroke: null,
    strokeWidth: 0,
    textBackgroundColor: null,
  },

  outline: {
    name: "アウトライン",
    category: "basic",
    previewDark: true,
    shadow: null,
    stroke: "#ffffff",
    strokeWidth: 2,
    textBackgroundColor: null,
  },

  "3d": {
    name: "3D",
    category: "basic",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 1,
      offsetX: 4,
      offsetY: 4,
    },
    stroke: "#ffffff",
    strokeWidth: 1,
    textBackgroundColor: null,
  },

  handwritten: {
    name: "手書き風",
    category: "basic",
    shadow: {
      color: "#000000",
      blur: 2,
      offsetX: 1,
      offsetY: 1,
    },
    stroke: null,
    strokeWidth: 0,
    fontStyle: "italic",
    textBackgroundColor: null,
  },

  whiteOutline: {
    name: "白抜き",
    category: "basic",
    previewDark: true,
    shadow: null,
    stroke: "#ffffff",
    strokeWidth: 1,
    fill: "rgb(0 0 0 / 50%)",
    textBackgroundColor: null,
  },

  // === テロップ（写真・レポ向け実用系） ===
  whiteBlackOutline: {
    name: "白文字＋黒フチ",
    category: "telop",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 4,
      offsetX: 2,
      offsetY: 2,
    },
    stroke: "#000000",
    strokeWidth: 4,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  blackWhiteOutline: {
    name: "黒文字＋白フチ",
    category: "telop",
    previewDark: true,
    shadow: null,
    stroke: "#ffffff",
    strokeWidth: 4,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(0 0 0 / 100%)",
    textBackgroundColor: null,
  },

  darkBanner: {
    name: "半透明黒帯",
    category: "telop",
    shadow: null,
    stroke: null,
    strokeWidth: 0,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: "rgb(0 0 0 / 65%)",
  },

  lightBanner: {
    name: "半透明白帯",
    category: "telop",
    shadow: null,
    stroke: null,
    strokeWidth: 0,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "rgb(20 20 20 / 100%)",
    textBackgroundColor: "rgb(255 255 255 / 80%)",
  },

  whiteDropShadow: {
    name: "白文字＋くっきり影",
    category: "telop",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 6,
      offsetX: 2,
      offsetY: 3,
    },
    stroke: null,
    strokeWidth: 0,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  newsTelop: {
    name: "速報テロップ",
    category: "telop",
    shadow: null,
    stroke: "#000000",
    strokeWidth: 1,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: "rgb(211 47 47 / 90%)",
  },

  // === ポップ・推し色カラー ===
  pop: {
    name: "ポップ",
    category: "pop",
    shadow: null,
    stroke: "#000000",
    strokeWidth: 3,
    fontWeight: "bold",
    textBackgroundColor: null,
  },

  pinkPop: {
    name: "ピンクポップ",
    category: "pop",
    previewDark: true,
    shadow: {
      color: "#c2185b",
      blur: 0,
      offsetX: 3,
      offsetY: 3,
    },
    stroke: "#ffffff",
    strokeWidth: 4,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 64 129 / 100%)",
    textBackgroundColor: null,
  },

  yellowImpact: {
    name: "イエロー黒フチ",
    category: "pop",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 2,
      offsetX: 3,
      offsetY: 3,
    },
    stroke: "#000000",
    strokeWidth: 4,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 235 59 / 100%)",
    textBackgroundColor: null,
  },

  skyTag: {
    name: "スカイタグ",
    category: "pop",
    shadow: null,
    stroke: null,
    strokeWidth: 0,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: "rgb(2 136 209 / 88%)",
  },

  pastelPinkTag: {
    name: "パステルピンク",
    category: "pop",
    shadow: null,
    stroke: "#ffffff",
    strokeWidth: 2,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(173 20 87 / 100%)",
    textBackgroundColor: "rgb(255 228 238 / 92%)",
  },

  mintPop: {
    name: "ミントポップ",
    category: "pop",
    previewDark: true,
    shadow: {
      color: "#0d3b4c",
      blur: 0,
      offsetX: 3,
      offsetY: 3,
    },
    stroke: "#0d3b4c",
    strokeWidth: 3,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(0 229 176 / 100%)",
    textBackgroundColor: null,
  },

  comicShadow: {
    name: "コミック風",
    category: "pop",
    previewDark: true,
    shadow: {
      color: "#00b0ff",
      blur: 0,
      offsetX: 5,
      offsetY: 5,
    },
    stroke: "#000000",
    strokeWidth: 3,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  retro: {
    name: "レトロ",
    category: "pop",
    shadow: {
      color: "#ff6400",
      blur: 3,
      offsetX: 3,
      offsetY: 3,
    },
    stroke: "#8B4513",
    strokeWidth: 1,
    fontWeight: "bold",
    textBackgroundColor: null,
  },

  colorfulShadow: {
    name: "カラブルシャドウ",
    category: "pop",
    shadow: {
      color: "#ff0000",
      blur: 0,
      offsetX: 7,
      offsetY: 7,
    },
    stroke: null,
    strokeWidth: 0,
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: "rgb(0 0 255 / 100%)",
  },

  // === ネオン・発光 ===
  neon: {
    name: "シアンネオン",
    category: "neon",
    previewDark: true,
    shadow: {
      color: "#00ffff",
      blur: 12,
      offsetX: 0,
      offsetY: 0,
    },
    stroke: "#00ffff",
    strokeWidth: 1,
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  pinkNeon: {
    name: "ピンクネオン",
    category: "neon",
    previewDark: true,
    shadow: {
      color: "#ff2e97",
      blur: 14,
      offsetX: 0,
      offsetY: 0,
    },
    stroke: "#ff2e97",
    strokeWidth: 1,
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  goldGlow: {
    name: "ゴールド発光",
    category: "neon",
    previewDark: true,
    shadow: {
      color: "#ff9800",
      blur: 14,
      offsetX: 0,
      offsetY: 0,
    },
    stroke: "#ffb300",
    strokeWidth: 1,
    fontWeight: "bold",
    fill: "rgb(255 248 220 / 100%)",
    textBackgroundColor: null,
  },

  purpleNeon: {
    name: "パープルネオン",
    category: "neon",
    previewDark: true,
    shadow: {
      color: "#7c4dff",
      blur: 14,
      offsetX: 0,
      offsetY: 0,
    },
    stroke: "#b388ff",
    strokeWidth: 1,
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  limeNeon: {
    name: "ライムネオン",
    category: "neon",
    previewDark: true,
    shadow: {
      color: "#64dd17",
      blur: 14,
      offsetX: 0,
      offsetY: 0,
    },
    stroke: "#76ff03",
    strokeWidth: 1,
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: null,
  },

  // === シック・映画・雑誌 ===
  cinemaSubtitle: {
    name: "シネマ字幕",
    category: "chic",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 4,
      offsetX: 0,
      offsetY: 2,
    },
    stroke: "#000000",
    strokeWidth: 1,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "rgb(250 248 240 / 100%)",
    textBackgroundColor: null,
  },

  goldRich: {
    name: "ゴールドリッチ",
    category: "chic",
    previewDark: true,
    shadow: {
      color: "#000000",
      blur: 5,
      offsetX: 2,
      offsetY: 3,
    },
    stroke: "#3e2723",
    strokeWidth: 2,
    fontWeight: "bold",
    fontStyle: "normal",
    fill: "rgb(218 175 68 / 100%)",
    textBackgroundColor: null,
  },

  darkGlass: {
    name: "ダークガラス",
    category: "chic",
    shadow: {
      color: "#000000",
      blur: 4,
      offsetX: 0,
      offsetY: 1,
    },
    stroke: null,
    strokeWidth: 0,
    fontWeight: "normal",
    fontStyle: "normal",
    fill: "rgb(245 245 245 / 100%)",
    textBackgroundColor: "rgb(18 24 38 / 72%)",
  },

  monoEditorial: {
    name: "モノクロ見出し",
    category: "chic",
    shadow: null,
    stroke: null,
    strokeWidth: 0,
    fontWeight: "bold",
    fontStyle: "italic",
    fill: "rgb(255 255 255 / 100%)",
    textBackgroundColor: "rgb(15 15 15 / 92%)",
  },
};

// デフォルトのテキスト効果
export const DEFAULT_TEXT_EFFECT = "normal";
