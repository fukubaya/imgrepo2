import type { Color, FontOption } from "../types";

// 0.1 単位で切り捨てる関数
export const roundToPointOne: (value: number) => number = (value) => {
  if (value === 0) return 0;
  return Math.round(value * 10) / 10;
};

export const hexToRgb: (hex: string) => Color = (hex: string) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
};

export const extractRGBA: (rgbop: string) => Color = (rgbop: string) => {
  const match = rgbop.match(/rgb?\((\d+)\s*(\d+)\s*(\d+)\s*\/\s*(\d*\.?\d+)%\s*\)/);
  if (!match) return { r: 0, g: 0, b: 0, a: 0 };

  const r = match[1];
  const g = match[2];
  const b = match[3];
  const a = match[4];

  return {
    r: parseInt(r, 10),
    g: parseInt(g, 10),
    b: parseInt(b, 10),
    a: parseFloat(a),
  };
};

export const rgbToHex: (color: Color) => string = (color: Color) => {
  return `#${((1 << 24) + (color.r << 16) + (color.g << 8) + color.b).toString(16).slice(1)}`;
};

// モバイル端末判定
export const isMobileDevice = (): boolean => {
  if (typeof navigator === "undefined") return false;
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  );
};

// Canvas要素のGPUバッキングストアを明示的に解放（特にiOS Safari向け）
export const releaseCanvasElement = (canvas?: HTMLCanvasElement | null): void => {
  if (!canvas) return;
  canvas.width = 0;
  canvas.height = 0;
};

// Fabricオブジェクトの内部キャッシュCanvasを明示的に解放して破棄
export const disposeFabricObject = (obj: unknown): void => {
  if (!obj || typeof obj !== "object") return;
  const target = obj as {
    _cacheCanvas?: HTMLCanvasElement | null;
    dispose?: () => void;
    getObjects?: () => unknown[];
  };
  if (typeof target.getObjects === "function") {
    for (const child of target.getObjects()) {
      disposeFabricObject(child);
    }
  }
  releaseCanvasElement(target._cacheCanvas);
  target.dispose?.();
};

export const isAvailableFont: (document: Document, font: FontOption) => boolean = (document, font) => {
  // baseフォントの場合は常にtrueを返す
  const baseFonts = ["monospace", "sans-serif", "serif"];
  for (const baseFont of baseFonts) {
    if (font.value === baseFont) {
      return true;
    }
  }

  // ローカルストレージからキャッシュを取得
  const cacheKey = `font-available-${font.value}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached !== null) {
    return cached === "true";
  }

  // フォントを指定して描画してサイズを比較する
  const testString = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    releaseCanvasElement(canvas);
    localStorage.setItem(cacheKey, "true");
    return true;
  }

  // ベースフォントでのサイズを取得
  for (const baseFont of baseFonts) {
    context.font = `72px ${baseFont}`;
    const baselineSize = context.measureText(testString).width;
    context.font = `72px ${font.value}`;
    const newSize = context.measureText(testString).width;

    // ベースフォントと比較してサイズが変わらない場合はフォントが利用不可
    if (newSize === baselineSize) {
      releaseCanvasElement(canvas);
      localStorage.setItem(cacheKey, "false");
      return false;
    }
  }

  releaseCanvasElement(canvas);
  localStorage.setItem(cacheKey, "true");
  return true;
};
