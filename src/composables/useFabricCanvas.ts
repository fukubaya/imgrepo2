import { markRaw, ref } from "vue";

// Fabric.jsをインポート
import { Canvas, type CanvasOptions, FabricImage, Rect, Textbox, type TOptions } from "fabric";
import { disposeFabricObject, releaseCanvasElement } from "../lib/common";

/**
 * Fabric.jsキャンバスを操作するためのコンポーザブル
 */
export function useFabricCanvas() {
  // キャンバス参照
  const canvas = ref<Canvas | null>(null);

  /**
   * キャンバスの初期化
   * @param canvasEl キャンバス要素
   * @param options キャンバスオプション
   * @returns 初期化されたキャンバス
   */
  const initCanvas = (canvasEl: HTMLCanvasElement, options: TOptions<CanvasOptions> = {}): Canvas => {
    // Fabric.jsキャンバスの作成
    // 表示サイズに合わせてsetDimensionsすることで、Retina画質を維持しつつCanvasメモリを大幅に削減する
    const fabricCanvas = markRaw(
      new Canvas(canvasEl, {
        preserveObjectStacking: true, // オブジェクトの重ね順を維持
        selection: true, // 複数選択を有効化
        ...options,
      }),
    );

    // キャンバス参照を設定
    canvas.value = fabricCanvas;

    return fabricCanvas;
  };

  /**
   * キャンバスの安全な破棄（Canvas要素のGPUメモリも明示解放）
   * @param fCanvas キャンバス
   */
  const disposeCanvas = (fCanvas: Canvas | null) => {
    if (!fCanvas) return;

    const lowerEl = fCanvas.lowerCanvasEl;
    const upperEl = fCanvas.upperCanvasEl;

    for (const obj of fCanvas.getObjects()) {
      disposeFabricObject(obj);
    }
    disposeFabricObject(fCanvas.backgroundImage);
    disposeFabricObject(fCanvas.overlayImage);

    void fCanvas.dispose();

    // iOS SafariでGPUバッキングストアを即時解放するためサイズを0にする
    releaseCanvasElement(lowerEl);
    releaseCanvasElement(upperEl);

    if (canvas.value === fCanvas) {
      canvas.value = null;
    }
  };

  /**
   * 背景画像の設定
   * @param canvas キャンバス
   * @param imageUrl 画像URL
   * @returns Promise
   */
  const setBackgroundImage = (fCanvas: Canvas, imageUrl: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      // Fabric.jsのImage.fromURLを使用して画像を読み込む
      FabricImage.fromURL(imageUrl).then((fabricImage: FabricImage) => {
        if (!fabricImage) {
          console.error("Failed to load image");
          reject(new Error("画像の読み込みに失敗しました"));
          return;
        }

        try {
          const scale = resizeCanvas(fCanvas, fabricImage);

          // 以前の背景画像があればキャッシュを解放
          if (fCanvas.backgroundImage) {
            disposeFabricObject(fCanvas.backgroundImage);
          }

          // 画像を配置
          fabricImage.set({
            originX: "left",
            originY: "top",
            left: 0,
            top: 0,
            selectable: false,
            evented: false,
          });

          // 背景として設定
          fCanvas.backgroundImage = markRaw(fabricImage);
          fCanvas.setZoom(scale);
          fCanvas.requestRenderAll();
          resolve();
        } catch (error) {
          console.error("Error setting background image:", error);
          reject(error);
        }
      });
    });
  };

  const resizeCanvas = (fCanvas: Canvas, fabricImage: FabricImage): number => {
    if (!fabricImage) {
      return 1.0;
    }

    const parentEl = fCanvas.wrapperEl.parentElement;
    const grandParentEl = parentEl?.parentElement;
    const greatGrandParentEl = grandParentEl?.parentElement;

    // 親コンテナの本来の幅・高さを正しく計測するため、過去のインライン指定があれば一旦リセット
    if (parentEl) {
      parentEl.style.width = "";
      parentEl.style.height = "";
    }
    if (grandParentEl) {
      grandParentEl.style.width = "";
      grandParentEl.style.height = "";
    }
    if (greatGrandParentEl) {
      greatGrandParentEl.style.width = "";
      greatGrandParentEl.style.height = "";
    }

    const containerWidth = parentEl?.clientWidth || parentEl?.offsetWidth || fCanvas.width;
    const containerHeight = parentEl?.clientHeight || parentEl?.offsetHeight || fCanvas.height;

    // 画像のサイズを取得
    const imgWidth = fabricImage.width || 1;
    const imgHeight = fabricImage.height || 1;

    // 画像のアスペクト比を維持しながらキャンバスのサイズを調整
    const scaleX = containerWidth / imgWidth;
    const scaleY = containerHeight / imgHeight;
    let scale = Math.min(scaleX, scaleY);

    // キャンバスのラッパー要素のサイズを設定
    let elWidth: number;
    let elHeight: number;
    // アスペクト比に基づいてキャンバスのサイズを設定
    if (containerWidth <= 600) {
      // スマートフォンや小さい画面の場合、幅を優先
      elWidth = containerWidth;
      elHeight = containerWidth * (imgHeight / imgWidth);
      scale = scaleX;
      const roundedWidth = Math.round(elWidth);
      const roundedHeight = Math.round(elHeight);
      if (parentEl) {
        parentEl.style.width = roundedWidth + "px";
        parentEl.style.height = roundedHeight + "px";
      }
      if (grandParentEl) {
        grandParentEl.style.width = roundedWidth + "px";
        grandParentEl.style.height = roundedHeight + "px";
      }
      if (greatGrandParentEl) {
        greatGrandParentEl.style.width = roundedWidth + "px";
        greatGrandParentEl.style.height = roundedHeight + "px";
      }
    } else if (scaleX > scaleY) {
      elWidth = containerHeight * (imgWidth / imgHeight);
      elHeight = containerHeight;
    } else {
      elWidth = containerWidth;
      elHeight = containerWidth * (imgHeight / imgWidth);
    }

    // 実Canvasバッキングストアを表示サイズに合わせる（未使用領域のメモリ消費を排除しつつRetina画質を維持）
    fCanvas.setDimensions({
      width: Math.round(elWidth),
      height: Math.round(elHeight),
    });

    return scale;
  };

  /**
   * オブジェクトの選択
   * @param canvas キャンバス
   * @param object 選択するオブジェクト
   */
  const selectObject = (canvas: Canvas, object: Textbox | Rect) => {
    canvas.setActiveObject(object);
    canvas.requestRenderAll();
  };

  /**
   * 選択の解除
   * @param canvas キャンバス
   */
  const deselectAll = (canvas: Canvas) => {
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  };

  /**
   * キャンバスのエクスポート（データURL）
   * @param canvas キャンバス
   * @param options エクスポートオプション
   * @returns データURL
   */
  const exportCanvas = (
    canvas: Canvas,
    options: { format?: "png" | "jpeg"; quality?: number } = {},
  ): string => {
    const { format = "png", quality = 1 } = options;

    // 選択状態を一時的に解除
    const activeObject = canvas.getActiveObject();
    const z = canvas.getZoom() || 1;
    const exportWidth = canvas.backgroundImage?.width || Math.round(canvas.width / z);
    const exportHeight = canvas.backgroundImage?.height || Math.round(canvas.height / z);
    canvas.discardActiveObject();
    canvas.requestRenderAll();

    // zoomを一時的に戻す
    canvas.setZoom(1.0);

    // 原寸サイズの一時Canvasに描画し、DataURL取得後に即座にGPUメモリを解放
    const tempCanvas = canvas.toCanvasElement(1.0, {
      width: exportWidth,
      height: exportHeight,
    });
    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    const dataUrl = tempCanvas.toDataURL(mimeType, quality);
    releaseCanvasElement(tempCanvas);

    // zoomを戻す
    canvas.setZoom(z);

    // 選択状態を復元
    if (activeObject) {
      canvas.setActiveObject(activeObject);
      canvas.requestRenderAll();
    }

    return dataUrl;
  };

  /**
   * キャンバスのエクスポート（Blob・低メモリ）
   * Base64文字列を介さずBlobを生成し、一時CanvasのGPUメモリを即座に解放する
   * @param canvas キャンバス
   * @param options エクスポートオプション
   * @returns Promise<Blob | null>
   */
  const exportCanvasBlob = (
    canvas: Canvas,
    options: { format?: "png" | "jpeg"; quality?: number } = {},
  ): Promise<Blob | null> => {
    const { format = "png", quality = 1 } = options;

    // 選択状態を一時的に解除
    const activeObject = canvas.getActiveObject();
    const z = canvas.getZoom() || 1;
    const exportWidth = canvas.backgroundImage?.width || Math.round(canvas.width / z);
    const exportHeight = canvas.backgroundImage?.height || Math.round(canvas.height / z);
    canvas.discardActiveObject();
    canvas.requestRenderAll();

    // zoomを一時的に戻す
    canvas.setZoom(1.0);

    // 原寸サイズの一時Canvasにフル解像度で描画
    const tempCanvas = canvas.toCanvasElement(1.0, {
      width: exportWidth,
      height: exportHeight,
    });

    // zoomと選択状態を復元
    canvas.setZoom(z);
    if (activeObject) {
      canvas.setActiveObject(activeObject);
      canvas.requestRenderAll();
    }

    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    return new Promise((resolve) => {
      tempCanvas.toBlob((blob) => {
        releaseCanvasElement(tempCanvas);
        resolve(blob);
      }, mimeType, quality);
    });
  };

  return {
    canvas,
    initCanvas,
    disposeCanvas,
    setBackgroundImage,
    resizeCanvas,
    selectObject,
    deselectAll,
    exportCanvas,
    exportCanvasBlob,
  };
}
