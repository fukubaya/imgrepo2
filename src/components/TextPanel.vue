<template>
  <div class="text-panel">
    <div
      class="text-style-panel"
      :class="{ 'panel-disabled': !isTextSelected }"
    >
      <div class="panel-header">
        <h3>テキストスタイル</h3>
      </div>

      <div class="panel-content" v-if="isTextSelected">
        <!-- エフェクトコピー/ペースト -->
        <!-- フォント選択 -->
        <div class="style-section">
          <select
            id="text-font"
            v-model="fontFamily"
            @change="debouncedUpdateFont"
            class="style-select"
          >
            <option
              v-for="font in availableFonts"
              :key="font.value"
              :value="font.value"
              :style="isMobile ? undefined : { fontFamily: font.value }"
            >
              {{ font.label }}
            </option>
          </select>
        </div>

        <div class="style-section">
          <div class="control-row">
            <div class="slider-with-value">
              <label for="text-scale">スケール</label>
              <button
                class="step-btn"
                @click="
                  scale = Math.round((scale - 0.1) * 10) / 10;
                  updateScale();
                "
              >
                -
              </button>
              <input
                type="range"
                id="text-scale"
                v-model.number="scale"
                min="0.1"
                max="50"
                step="0.1"
                @input="debouncedUpdateScale"
                class="effect-slider"
              />
              <button
                class="step-btn"
                @click="
                  scale = Math.round((scale + 0.1) * 10) / 10;
                  updateScale();
                "
              >
                +
              </button>
              <span class="value-display">{{ scale }}</span>
            </div>
          </div>
        </div>

        <div class="style-section">
          <div class="control-row">
            <div class="slider-with-value">
              <label for="line-height">行の高さ</label>
              <button
                class="step-btn"
                @click="
                  lineHeight = Math.round((lineHeight - 0.1) * 10)
                    / 10;
                  updateLineHeight();
                "
              >
                -
              </button>
              <input
                type="range"
                id="line-height"
                v-model.number="lineHeight"
                min="0.5"
                max="3"
                step="0.1"
                @input="debouncedUpdateLineHeight"
                class="effect-slider"
              />
              <button
                class="step-btn"
                @click="
                  lineHeight = Math.round((lineHeight + 0.1) * 10)
                    / 10;
                  updateLineHeight();
                "
              >
                +
              </button>
              <span class="value-display">{{ lineHeight }}</span>
            </div>
          </div>
        </div>

        <div class="style-buttons-section">
          <div class="buttons">
            <button @click="handleSplitText" class="style-btn" title="分割">
              <span class="icon">✁</span>
            </button>
          </div>
          <!-- テキスト色 -->
          <div class="buttons">
            <input
              type="color"
              id="text-color"
              v-model="textColor"
              @input="debouncedUpdateColor"
              class="style-color-picker"
            />
          </div>
          <!-- テキストスタイルボタン -->
          <div class="buttons">
            <button
              :class="{ active: isBold }"
              @click="toggleBold"
              title="太字"
              class="style-btn"
            >
              <span class="icon">B</span>
            </button>
            <button
              :class="{ active: isItalic }"
              @click="toggleItalic"
              title="斜体"
              class="style-btn"
            >
              <span class="icon">I</span>
            </button>
            <button
              :class="{ active: isUnderline }"
              @click="toggleUnderline"
              title="下線"
              class="style-btn"
            >
              <span class="icon">U</span>
            </button>
          </div>

          <!-- テキスト配置 -->
          <div class="buttons">
            <button
              :class="{ active: textAlign === 'left' }"
              @click="setTextAlign('left' as any)"
              title="左揃え"
              class="style-btn"
            >
              <span class="icon">⟵</span>
            </button>
            <button
              :class="{ active: textAlign === 'center' }"
              @click="setTextAlign('center' as any)"
              title="中央揃え"
              class="style-btn"
            >
              <span class="icon">⟷</span>
            </button>
            <button
              :class="{ active: textAlign === 'right' }"
              @click="setTextAlign('right' as any)"
              title="右揃え"
              class="style-btn"
            >
              <span class="icon">⟶</span>
            </button>
          </div>
        </div>

        <div class="style-section">
          <div class="control-row">
            <div class="slider-with-value">
              <label for="background-color-opacity">透明度</label>
              <button
                class="step-btn"
                @click="
                  textColorOpacity = Math.max(
                    0,
                    Math.round((textColorOpacity - 0.05) * 100) / 100,
                  );
                  updateColor();
                "
              >
                -
              </button>
              <input
                type="range"
                id="background-color-opacity"
                v-model.number="textColorOpacity"
                min="0"
                max="1"
                step="0.01"
                @input="debouncedUpdateColor"
                class="effect-slider"
              />
              <button
                class="step-btn"
                @click="
                  textColorOpacity = Math.min(
                    1,
                    Math.round((textColorOpacity + 0.05) * 100) / 100,
                  );
                  updateColor();
                "
              >
                +
              </button>
              <span class="value-display">{{
                  Math.round(
                    textColorOpacity * 100,
                  )
                }}%</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-content empty-state" v-else>
        <p>テキストを選択してください</p>
      </div>
    </div>
    <div
      class="text-effects-panel"
      :class="{ 'panel-disabled': !isTextSelected }"
    >
      <div class="panel-header">
        <h3>テキスト効果</h3>
      </div>

      <div class="panel-content" v-if="isTextSelected">
        <!-- 影効果 -->
        <div class="effect-section">
          <div class="effect-header">
            <h4>影</h4>
            <label class="toggle-switch">
              <input type="checkbox" v-model="hasShadow" @change="updateShadow">
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="effect-controls" v-if="hasShadow">
            <div class="control-row">
              <input
                type="color"
                id="shadow-color"
                v-model="shadowColor"
                @input="debouncedUpdateShadow"
                class="effect-color-picker"
                v-if="hasShadow"
              />
            </div>
            <div class="control-row">
              <div class="slider-with-value">
                <label for="shadow-blur">ぼかし</label>
                <button
                  class="step-btn"
                  @click="
                    shadowBlur = Math.max(0, shadowBlur - 1);
                    updateShadow();
                  "
                >
                  -
                </button>
                <input
                  type="range"
                  id="shadow-blur"
                  v-model.number="shadowBlur"
                  min="0"
                  max="50"
                  @input="debouncedUpdateShadow"
                  class="effect-slider"
                />
                <button
                  class="step-btn"
                  @click="
                    shadowBlur = Math.min(50, shadowBlur + 1);
                    updateShadow();
                  "
                >
                  +
                </button>
                <span class="value-display">{{ shadowBlur }}px</span>
              </div>
            </div>

            <div class="control-row">
              <div class="slider-with-value">
                <label for="shadow-offset-x">X</label>
                <button
                  class="step-btn"
                  @click="
                    shadowOffsetX = Math.max(
                      -50,
                      shadowOffsetX - 1,
                    );
                    updateShadow();
                  "
                >
                  -
                </button>
                <input
                  type="range"
                  id="shadow-offset-x"
                  v-model.number="shadowOffsetX"
                  min="-50"
                  max="50"
                  @input="debouncedUpdateShadow"
                  class="effect-slider"
                />
                <button
                  class="step-btn"
                  @click="
                    shadowOffsetX = Math.min(50, shadowOffsetX + 1);
                    updateShadow();
                  "
                >
                  +
                </button>
                <span class="value-display">{{ shadowOffsetX }}px</span>
              </div>
            </div>

            <div class="control-row">
              <div class="slider-with-value">
                <label for="shadow-offset-y">Y</label>
                <button
                  class="step-btn"
                  @click="
                    shadowOffsetY = Math.max(
                      -50,
                      shadowOffsetY - 1,
                    );
                    updateShadow();
                  "
                >
                  -
                </button>
                <input
                  type="range"
                  id="shadow-offset-y"
                  v-model.number="shadowOffsetY"
                  min="-50"
                  max="50"
                  @input="debouncedUpdateShadow"
                  class="effect-slider"
                />
                <button
                  class="step-btn"
                  @click="
                    shadowOffsetY = Math.min(50, shadowOffsetY + 1);
                    updateShadow();
                  "
                >
                  +
                </button>
                <span class="value-display">{{ shadowOffsetY }}px</span>
              </div>
            </div>
          </div>
        </div>

        <!-- アウトライン効果 -->
        <div class="effect-section">
          <div class="effect-header">
            <h4>アウトライン</h4>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="hasOutline"
                @change="updateOutline"
              >
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="effect-controls" v-if="hasOutline">
            <div class="control-row">
              <input
                type="color"
                id="outline-color"
                v-model="outlineColor"
                @input="debouncedUpdateOutline"
                class="effect-color-picker"
                v-if="hasOutline"
              />
            </div>
            <div class="control-row">
              <div class="slider-with-value">
                <label for="outline-width">太さ</label>
                <button
                  class="step-btn"
                  @click="
                    outlineWidth = Math.max(1, outlineWidth - 1);
                    updateOutline();
                  "
                >
                  -
                </button>
                <input
                  type="range"
                  id="outline-width"
                  v-model.number="outlineWidth"
                  min="1"
                  max="10"
                  @input="debouncedUpdateOutline"
                  class="effect-slider"
                />
                <button
                  class="step-btn"
                  @click="
                    outlineWidth = Math.min(10, outlineWidth + 1);
                    updateOutline();
                  "
                >
                  +
                </button>
                <span class="value-display">{{ outlineWidth }}px</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 背景色  -->
        <div class="effect-section">
          <div class="effect-header">
            <h4>背景色</h4>
            <label class="toggle-switch">
              <input
                type="checkbox"
                v-model="hasBackgroundColor"
                @change="updateBackgroundColor"
              >
              <span class="toggle-slider"></span>
            </label>
          </div>

          <div class="effect-controls" v-if="hasBackgroundColor">
            <div class="control-row">
              <input
                type="color"
                id="background-color"
                v-model="backgroundColor"
                @input="debouncedUpdateBackgroundColor"
                class="effect-color-picker"
              />
            </div>
            <div class="control-row">
              <div class="slider-with-value">
                <label for="background-color-opacity">透明度</label>
                <button
                  class="step-btn"
                  @click="
                    backgroundColorOpacity = Math.max(
                      0,
                      Math.round(
                        (backgroundColorOpacity - 0.05) * 100,
                      ) / 100,
                    );
                    updateBackgroundColor();
                  "
                >
                  -
                </button>
                <input
                  type="range"
                  id="background-color-opacity"
                  v-model.number="backgroundColorOpacity"
                  min="0"
                  max="1"
                  step="0.01"
                  @input="debouncedUpdateBackgroundColor"
                  class="effect-slider"
                />
                <button
                  class="step-btn"
                  @click="
                    backgroundColorOpacity = Math.min(
                      1,
                      Math.round(
                        (backgroundColorOpacity + 0.05) * 100,
                      ) / 100,
                    );
                    updateBackgroundColor();
                  "
                >
                  +
                </button>
                <span class="value-display">{{
                    Math.round(
                      backgroundColorOpacity * 100,
                    )
                  }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- エフェクトプリセット -->
        <div class="effect-section">
          <h4>エフェクトプリセット</h4>
          <div class="preset-categories">
            <button
              v-for="cat in TEXT_EFFECT_CATEGORIES"
              :key="cat.value"
              @click="selectedPresetCategory = cat.value"
              class="preset-category-btn"
              :class="{ active: selectedPresetCategory === cat.value }"
            >
              {{ cat.label }}
            </button>
          </div>
          <div class="effect-presets">
            <button
              v-for="[key, preset] in filteredPresets"
              :key="key"
              @click="applyPreset(key)"
              class="preset-btn"
              :class="{ 'preset-btn-dark': preset.previewDark && !preset.textBackgroundColor }"
              :title="preset.name"
              :style="getPresetButtonStyle(preset)"
            >
              {{ preset.name }}
            </button>
          </div>
        </div>
      </div>

      <div class="panel-content empty-state" v-else>
        <p>テキストを選択してください</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Shadow, Textbox } from "fabric";
import FontFaceObserver from "fontfaceobserver";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useFabricText } from "../composables/useFabricText";
import { useFont } from "../composables/useFont";
import { AVAILABLE_FONTS, DEFAULT_FONT } from "../constants/fonts";
import { TEXT_EFFECT_CATEGORIES, TEXT_EFFECT_PRESETS } from "../constants/textEffects";
import type { TextEffectCategory, TextEffectPreset } from "../types";
import {
  extractRGBA,
  hexToRgb,
  isAvailableFont,
  isMobileDevice,
  rgbToHex,
  roundToPointOne,
} from "../lib/common";
import { useEditorStore } from "../stores/editorStore";

// ストア
const store = useEditorStore();

// コンポーザブル
const {
  updateTextStyle,
  applyTextEffect,
  copyTextStylesAndEffects,
  pasteTextStylesAndEffects,
  splitTextAtCursor,
} = useFabricText();

// フォントリスト
const availableFonts = ref(AVAILABLE_FONTS);
const isMobile = isMobileDevice();
let isMounted = true;

// テキスト選択状態
const isTextSelected = computed(() => {
  return store.isTextSelected;
});

// フォント読み込み
const { loadFont } = useFont();

// 選択中のテキストオブジェクト
const selectedText = computed<Textbox | null>(() => {
  if (isTextSelected.value && store.selectedObject) {
    return store.selectedObject as Textbox;
  }
  return null;
});

// スタイル設定
const fontFamily = ref("Arial");
const fontSize = ref(30);
const textColor = ref("#000000");
const textColorOpacity = ref(1);
const isBold = ref(false);
const isItalic = ref(false);
const isUnderline = ref(false);
const textAlign = ref("left");
const scale = ref(1);
const lineHeight = ref(1.2);

//
onMounted(() => {
  // fontの読み込み（useFont内で1回のみロード）
  loadFont(document, {
    kitId: import.meta.env.VITE_ADOBE_KITID,
    scriptTimeout: 3000,
    async: true,
    active: () => {
      if (!isMounted) return;
      // フォント読み込み完了後に利用可能なフォントを更新
      availableFonts.value = AVAILABLE_FONTS.filter((font) => {
        return isAvailableFont(document, font);
      });
      // 読み込み完了後にキャンバスを再描画
      store.selectedObject?.canvas?.requestRenderAll();
    },
    inactive: () => {
      if (!isMounted) return;
      console.warn("Fonts failed to load");
    },
  });
});

// 選択テキストが変わったらスタイル設定を更新
watch(selectedText, (text) => {
  if (text) {
    // 選択オブジェクトが有効であることを確認
    if (
      !text.canvas || (typeof text.isType === "function"
        ? text.isType("activeSelection")
        : (text.isType as unknown) === "activeSelection")
    ) {
      console.warn("Selected text invalid or no canvas, skipping style update");
      return;
    }
    const rgba = extractRGBA(text.fill as string || "rgb(0 0 0 / 100%)");
    fontFamily.value = text.fontFamily
        && isAvailableFont(document, {
          value: text.fontFamily,
          label: text.fontFamily,
        })
      ? text.fontFamily
      : DEFAULT_FONT;
    fontSize.value = text.fontSize || 30;
    textColor.value = rgbToHex(rgba);
    textColorOpacity.value = rgba.a ? rgba.a / 100.0 : 1;
    isBold.value = text.fontWeight === "bold";
    isItalic.value = text.fontStyle === "italic";
    isUnderline.value = text.underline || false;
    textAlign.value = text.textAlign || "left";
    const rScale = roundToPointOne(text.scaleX || text.scaleY || 1);
    text.scaleX = rScale;
    text.scaleY = rScale;
    scale.value = rScale;
    lineHeight.value = text.lineHeight || 1.2;
  }
}, { immediate: true });

// キャンバス操作時（リサイズ・スケーリング）に選択中テキストの値を同期
const syncFromSelectedText = () => {
  const text = selectedText.value;
  if (!text) return;
  const rScale = roundToPointOne(text.scaleX || text.scaleY || 1);
  scale.value = rScale;
  if (text.fontSize) {
    fontSize.value = text.fontSize;
  }
  if (text.lineHeight) {
    lineHeight.value = text.lineHeight;
  }
};

const handleCanvasObjectModified = (e: any) => {
  if (!selectedText.value) return;
  const target = e.target;
  if (target === selectedText.value) {
    syncFromSelectedText();
  }
};

// キャンバスイベントの監視（ドラッグによるリサイズ・変形を即座にUIに反映）
watch(
  () => store.canvas,
  (canvas, oldCanvas) => {
    if (oldCanvas) {
      oldCanvas.off("object:scaling", handleCanvasObjectModified);
      oldCanvas.off("object:modified", handleCanvasObjectModified);
      oldCanvas.off("object:resizing", handleCanvasObjectModified);
    }
    if (canvas) {
      canvas.on("object:scaling", handleCanvasObjectModified);
      canvas.on("object:modified", handleCanvasObjectModified);
      canvas.on("object:resizing", handleCanvasObjectModified);
    }
  },
  { immediate: true },
);

onUnmounted(() => {
  isMounted = false;
  clearTimeout(fontTimer);
  clearTimeout(colorTimer);
  clearTimeout(scaleTimer);
  clearTimeout(lineHeightTimer);
  clearTimeout(updateTimer);
  if (store.canvas) {
    store.canvas.off("object:scaling", handleCanvasObjectModified);
    store.canvas.off("object:modified", handleCanvasObjectModified);
    store.canvas.off("object:resizing", handleCanvasObjectModified);
  }
});

// 各スタイルの個別更新（関係ないプロパティを上書きしない）
const updateFont = () => {
  if (!selectedText.value) return;

  const font = fontFamily.value;
  const observer = new FontFaceObserver(font);

  const applyFont = () => {
    if (!selectedText.value) return;
    try {
      updateTextStyle(selectedText.value, {
        fontFamily: font,
      });
      selectedText.value.setCoords();
      selectedText.value.canvas?.requestRenderAll();
    } catch (e) {
      console.error("Error updating font:", e);
    }
  };

  observer.load().then(applyFont).catch((e: Error) => {
    console.warn("Font load failed:", font, e);
    applyFont();
  });
};

const updateColor = () => {
  if (!selectedText.value) return;
  const rgba = hexToRgb(textColor.value);
  try {
    updateTextStyle(selectedText.value, {
      fill: `rgb(${rgba.r} ${rgba.g} ${rgba.b} / ${
        textColorOpacity.value * 100
      }%)`,
    });
    selectedText.value.canvas?.requestRenderAll();
  } catch (e) {
    console.error("Error updating text color:", e);
  }
};

const updateScale = () => {
  if (!selectedText.value) return;
  try {
    updateTextStyle(selectedText.value, {
      scaleX: scale.value,
      scaleY: scale.value,
    });
    selectedText.value.setCoords();
    selectedText.value.canvas?.requestRenderAll();
  } catch (e) {
    console.error("Error updating scale:", e);
  }
};

const updateLineHeight = () => {
  if (!selectedText.value) return;
  try {
    updateTextStyle(selectedText.value, {
      lineHeight: lineHeight.value,
    });
    selectedText.value.setCoords();
    selectedText.value.canvas?.requestRenderAll();
  } catch (e) {
    console.error("Error updating line height:", e);
  }
};

let fontTimer: number | undefined;
const debouncedUpdateFont = () => {
  clearTimeout(fontTimer);
  fontTimer = setTimeout(() => {
    updateFont();
  }, 100);
};

let colorTimer: number | undefined;
const debouncedUpdateColor = () => {
  clearTimeout(colorTimer);
  colorTimer = setTimeout(() => {
    updateColor();
  }, 100);
};

let scaleTimer: number | undefined;
const debouncedUpdateScale = () => {
  clearTimeout(scaleTimer);
  scaleTimer = setTimeout(() => {
    updateScale();
  }, 100);
};

let lineHeightTimer: number | undefined;
const debouncedUpdateLineHeight = () => {
  clearTimeout(lineHeightTimer);
  lineHeightTimer = setTimeout(() => {
    updateLineHeight();
  }, 100);
};

let updateTimer: number | undefined;
const debouncedUpdateShadow = () => {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => {
    updateShadow();
  }, 100);
};

const debouncedUpdateOutline = () => {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => {
    updateOutline();
  }, 100);
};

const debouncedUpdateBackgroundColor = () => {
  clearTimeout(updateTimer);
  updateTimer = setTimeout(() => {
    updateBackgroundColor();
  }, 100);
};

// エフェクトのコピー
const copyEffects = () => {
  if (!selectedText.value) return;
  copyTextStylesAndEffects(selectedText.value);
};

// テキスト分割
const handleSplitText = () => {
  if (!selectedText.value) return;
  splitTextAtCursor(selectedText.value, (newText) => {
    store.canvas?.add(newText);
    store.canvas?.setActiveObject(newText);
    store.canvas?.requestRenderAll();
  });
};

// エフェクトのペースト
const pasteEffects = () => {
  if (!selectedText.value) return;
  pasteTextStylesAndEffects(selectedText.value);

  // UI状態も更新
  const text = selectedText.value;
  if (text) {
    // 影
    const shadow = text.shadow;
    hasShadow.value = !!shadow;
    if (shadow) {
      shadowColor.value = shadow.color as string || "#000000";
      shadowBlur.value = shadow.blur;
      shadowOffsetX.value = shadow.offsetX;
      shadowOffsetY.value = shadow.offsetY;
    } else {
      hasShadow.value = false;
    }

    // アウトライン
    hasOutline.value = !!text.stroke && text.strokeWidth! > 0;
    if (text.stroke) {
      outlineColor.value = text.stroke as string;
      outlineWidth.value = text.strokeWidth === undefined
        ? 1
        : text.strokeWidth;
    } else {
      hasOutline.value = false;
    }

    // 背景色
    hasBackgroundColor.value = !!text.textBackgroundColor;
    if (text.textBackgroundColor) {
      hasBackgroundColor.value = true;
      // RGBA形式から色と透明度を抽出
      const rgba = extractRGBA(
        text.textBackgroundColor as string || "rgb(0 0 0 / 100%)",
      );
      backgroundColor.value = rgbToHex(rgba);
      backgroundColorOpacity.value = rgba.a ? rgba.a / 100 : 1;
    } else {
      hasBackgroundColor.value = false;
    }

    // fillの色と透明度を設定
    if (text.fill) {
      const rgba = extractRGBA(text.fill as string);
      textColor.value = rgbToHex(rgba);
      textColorOpacity.value = rgba.a ? rgba.a / 100 : 1;
    }

    // スタイルも更新
    const rgba = extractRGBA(text.fill as string || "rgb(0 0 0 / 100%)");
    fontFamily.value = text.fontFamily || DEFAULT_FONT;
    fontSize.value = text.fontSize || 30;
    textColor.value = rgbToHex(rgba);
    textColorOpacity.value = rgba.a ? rgba.a / 100.0 : 1;
    isBold.value = text.fontWeight === "bold";
    isItalic.value = text.fontStyle === "italic";
    isUnderline.value = text.underline || false;
    textAlign.value = text.textAlign || "left";
    const rScale = roundToPointOne(text.scaleX || text.scaleY || 1);
    text.scaleX = rScale;
    text.scaleY = rScale;
    scale.value = rScale;
    lineHeight.value = text.lineHeight || 1.2;
  }
};

defineExpose({
  copyEffects,
  pasteEffects,
});

// 太字の切り替え
const toggleBold = () => {
  isBold.value = !isBold.value;
  if (!selectedText.value) return;
  updateTextStyle(selectedText.value, {
    fontWeight: isBold.value ? "bold" : "normal",
  });
};

// 斜体の切り替え
const toggleItalic = () => {
  isItalic.value = !isItalic.value;
  if (!selectedText.value) return;
  updateTextStyle(selectedText.value, {
    fontStyle: isItalic.value ? "italic" : "normal",
  });
};

// 下線の切り替え
const toggleUnderline = () => {
  isUnderline.value = !isUnderline.value;
  if (!selectedText.value) return;
  updateTextStyle(selectedText.value, {
    underline: isUnderline.value,
  });
};

// テキスト配置の設定
const setTextAlign = (align: any) => {
  textAlign.value = align;
  if (!selectedText.value) return;
  updateTextStyle(selectedText.value, {
    textAlign: align,
  });
};

// 影設定
const hasShadow = ref(false);
const shadowColor = ref("rgba(0,0,0,0.6)");
const shadowBlur = ref(5);
const shadowOffsetX = ref(5);
const shadowOffsetY = ref(5);

// アウトライン設定
const hasOutline = ref(false);
const outlineColor = ref("#ffffff");
const outlineWidth = ref(1);

// 背景色設定
const hasBackgroundColor = ref(false);
const backgroundColor = ref("#ffffff");
const backgroundColorOpacity = ref(1);

// 選択テキストが変わったら効果設定を更新
watch(selectedText, (text) => {
  if (text) {
    // 影
    const shadow = text.shadow;
    hasShadow.value = !!shadow;
    if (shadow) {
      shadowColor.value = shadow.color || "#000000";
      shadowBlur.value = shadow.blur;
      shadowOffsetX.value = shadow.offsetX;
      shadowOffsetY.value = shadow.offsetY;
    }

    // アウトライン
    hasOutline.value = !!text.stroke && text.strokeWidth! > 0;
    if (text.stroke) {
      outlineColor.value = text.stroke as string;
      outlineWidth.value = text.strokeWidth === undefined
        ? 1
        : text.strokeWidth;
    }

    // 背景色
    hasBackgroundColor.value = !!text.textBackgroundColor;
    if (text.textBackgroundColor) {
      hasBackgroundColor.value = true;
      // RGBA形式から色と透明度を抽出
      const rgba = extractRGBA(
        text.textBackgroundColor as string || "rgb(0 0 0 / 100%)",
      );
      backgroundColor.value = rgbToHex(rgba);
      backgroundColorOpacity.value = rgba.a ? rgba.a / 100 : 1;
    }
  }
}, { immediate: true });

// 影の更新
const updateShadow = () => {
  if (!selectedText.value) return;

  if (hasShadow.value) {
    // Fabric.jsのShadowオブジェクトを作成
    const shadowOptions = new Shadow({
      affectStroke: false,
      blur: shadowBlur.value,
      color: shadowColor.value,
      includeDefaultValues: true,
      nonScaling: false,
      offsetX: shadowOffsetX.value,
      offsetY: shadowOffsetY.value,
    });

    updateTextStyle(selectedText.value, {
      shadow: shadowOptions,
    });
  } else {
    updateTextStyle(selectedText.value, {
      shadow: null,
    });
  }
};

// アウトラインの更新
const updateOutline = () => {
  if (!selectedText.value) return;

  if (hasOutline.value) {
    updateTextStyle(selectedText.value, {
      stroke: outlineColor.value,
      strokeWidth: outlineWidth.value,
    });
  } else {
    updateTextStyle(selectedText.value, {
      stroke: null,
      strokeWidth: 0,
    });
  }
};

// 背景色の更新
const updateBackgroundColor = () => {
  if (!selectedText.value) return;

  if (hasBackgroundColor.value) {
    // RGBカラーをRGBAに変換
    const rgba = hexToRgb(backgroundColor.value as string);
    updateTextStyle(selectedText.value, {
      textBackgroundColor: `rgb(${rgba.r} ${rgba.g} ${rgba.b} / ${
        backgroundColorOpacity.value * 100
      }%)`,
    });
  } else {
    updateTextStyle(selectedText.value, {
      textBackgroundColor: null,
    });
  }
};

// プリセットカテゴリフィルタ
const selectedPresetCategory = ref<"all" | TextEffectCategory>("all");

const filteredPresets = computed(() => {
  const entries = Object.entries(TEXT_EFFECT_PRESETS);
  if (selectedPresetCategory.value === "all") {
    return entries;
  }
  return entries.filter(([, preset]) => preset.category === selectedPresetCategory.value);
});

const getPresetButtonStyle = (preset: TextEffectPreset) => {
  const strokeWidth = preset.stroke ? Math.min(preset.strokeWidth || 1, 1.5) : 0;
  const shadow = preset.shadow
    ? `${Math.max(-3, Math.min(3, preset.shadow.offsetX))}px ${
      Math.max(-3, Math.min(3, preset.shadow.offsetY))
    }px ${Math.min(preset.shadow.blur, 8)}px ${preset.shadow.color}`
    : "none";

  return {
    color: preset.fill || (preset.previewDark ? "#ffffff" : "#222222"),
    textShadow: shadow,
    "-webkit-text-stroke": preset.stroke ? `${strokeWidth}px ${preset.stroke}` : "none",
    paintOrder: "stroke fill",
    backgroundColor: preset.textBackgroundColor
      ? preset.textBackgroundColor
      : preset.previewDark
      ? "#242936"
      : "#ffffff",
    fontWeight: preset.fontWeight ? String(preset.fontWeight) : "normal",
    fontStyle: preset.fontStyle || "normal",
  };
};

// エフェクトプリセットの適用
const applyPreset = (presetName: string) => {
  if (!selectedText.value) return;

  const preset = TEXT_EFFECT_PRESETS[presetName];
  if (preset) {
    // UI状態も更新
    if (preset.shadow) {
      hasShadow.value = true;
      shadowColor.value = preset.shadow.color;
      shadowBlur.value = preset.shadow.blur;
      shadowOffsetX.value = preset.shadow.offsetX;
      shadowOffsetY.value = preset.shadow.offsetY;
    } else {
      hasShadow.value = false;
    }

    if (preset.stroke) {
      hasOutline.value = true;
      outlineColor.value = preset.stroke;
      outlineWidth.value = preset.strokeWidth === undefined
        ? 1
        : preset.strokeWidth;
    } else {
      hasOutline.value = false;
    }

    if (preset.textBackgroundColor) {
      hasBackgroundColor.value = true;
      const rgba = extractRGBA(preset.textBackgroundColor);
      backgroundColor.value = rgbToHex(rgba);
      backgroundColorOpacity.value = rgba.a ? rgba.a / 100 : 1;
    } else {
      hasBackgroundColor.value = false;
    }

    // fillの色と透明度を設定
    if (preset.fill) {
      const rgba = extractRGBA(preset.fill);
      textColor.value = rgbToHex(rgba);
      textColorOpacity.value = rgba.a ? rgba.a / 100 : 1;
    }

    // 太字・斜体もUI同期
    if (preset.fontWeight !== undefined) {
      isBold.value = preset.fontWeight === "bold";
    }
    if (preset.fontStyle !== undefined) {
      isItalic.value = preset.fontStyle === "italic";
    }

    // プリセット設定を反映
    applyTextEffect(selectedText.value, preset);
  }
};
</script>

<style scoped>
.text-panel {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  width: 100%;
}

.panel-disabled {
  opacity: 0.7;
}

.panel-header {
  background-color: #f5f5f5;
  padding: 10px 15px;
  border-bottom: 1px solid #eee;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.panel-content {
  padding: 15px;
}

.style-section {
  margin-bottom: 15px;
}

.style-buttons-section {
  margin-bottom: 15px;
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

  .style-section label {
  display: block;
  margin-bottom: 5px;
  font-size: 14px;
  color: #555;
}

.style-select {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.slider-with-value {
  display: flex;
  align-items: center;
  gap: 5px;
}

.value-display {
  min-width: 30px;
  text-align: right;
  font-size: 14px;
  color: #555;
}

.style-color-picker {
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

 .buttons {
  display: flex;
  gap: 5px;
}

.style-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  border: 1px solid #ddd;
  background-color: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.style-btn:hover {
  background-color: #f5f5f5;
}

.style-btn.active {
  background-color: #e0e0e0;
  border-color: #bbb;
}

.icon {
  font-size: 16px;
  line-height: 1;
}

.effect-section {
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  padding-bottom: 15px;
}

.effect-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.effect-section h4 {
  margin: 0 0 10px 0;
  font-size: 14px;
  font-weight: 600;
  color: #444;
}

.effect-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.effect-header h4 {
  margin: 0;
}

.control-row {
  margin-bottom: 10px;
}

.control-row label {
  display: block;
  margin-bottom: 5px;
  font-size: 13px;
  color: #555;
  min-width: 3em;
  text-align: right;
}

.step-btn {
  padding: 0 8px;
  background: #eee;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.step-btn:hover {
  background: #ddd;
}
.effect-slider {
  flex: 1;
  height: 6px;
  background-color: #eee;
  border-radius: 3px;
  outline: none;
}

.value-display {
  min-width: 30px;
  text-align: right;
  font-size: 13px;
  color: #555;
}

.effect-color-picker {
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}


.toggle-switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 20px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 20px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 2px;
  bottom: 2px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: #2196F3;
}

input:checked + .toggle-slider:before {
  transform: translateX(20px);
}

.preset-categories {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
}

.preset-category-btn {
  padding: 3px 8px;
  border: 1px solid #ddd;
  background-color: #f8f9fa;
  color: #555;
  border-radius: 12px;
  cursor: pointer;
  font-size: 11px;
  transition: all 0.2s;
}

.preset-category-btn:hover {
  background-color: #eceff1;
}

.preset-category-btn.active {
  background-color: #2196F3;
  border-color: #2196F3;
  color: #fff;
}

.effect-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.preset-btn {
  padding: 6px 10px;
  border: 1px solid #ddd;
  background-color: #fff;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s;
}

.preset-btn-dark {
  border-color: #3a4152;
}

.preset-btn:hover {
  opacity: 0.88;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #999;
  font-size: 14px;
}

@media (max-width: 600px) {
  .text-panel {
    max-width: 100%;
  }

  .panel-content {
    padding: 10px;
  }

  .effect-section {
    margin-bottom: 15px;
    padding-bottom: 10px;
  }

  .text-panel {
    display: flex;
    gap: 10px;
  }

  .text-style-panel, .text-effects-panel {
    flex: 1;
    min-width: 0;
  }

  .style-buttons-section {
    justify-content: center;
    flex-wrap: wrap;
  }

  .effect-slider {
    width: 20%;
  }
}
</style>
