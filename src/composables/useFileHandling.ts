import { ref } from "vue";
import { releaseCanvasElement } from "../lib/common";

// mobile safari の制限のため 4096 * 4096 を超える画像は縮小する
// 少し小さめのサイズを上限とする
const MAX_IMAGE_SIZE = 3200 * 3200;

/**
 * ファイル操作のためのコンポーザブル
 */
export function useFileHandling() {
  // 読み込み中フラグ
  const isLoading = ref(false);
  // エラーメッセージ
  const errorMessage = ref<string | null>(null);

  /**
   * 画像ファイルの読み込み
   * Base64文字列の多重保持を避けるためObject URLを使用する
   * @param file ファイルオブジェクト
   * @returns Promise<string> Object URL
   */
  const loadImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // 読み込み中フラグを設定
      isLoading.value = true;
      errorMessage.value = null;

      // ファイルが画像かどうかチェック
      if (!file.type.match("image.*")) {
        errorMessage.value = "画像ファイルを選択してください";
        isLoading.value = false;
        reject(new Error("画像ファイルではありません"));
        return;
      }

      const rawUrl = URL.createObjectURL(file);
      const orgimg = new Image();

      orgimg.onload = () => {
        // 最大サイズを超える場合は縮小してからObject URLを生成
        if (orgimg.width * orgimg.height > MAX_IMAGE_SIZE) {
          const r = Math.sqrt(MAX_IMAGE_SIZE / (orgimg.width * orgimg.height));
          const newimg = document.createElement("canvas");
          newimg.width = Math.round(orgimg.width * r);
          newimg.height = Math.round(orgimg.height * r);
          const ctx = newimg.getContext("2d");
          ctx?.drawImage(orgimg, 0, 0, newimg.width, newimg.height);

          const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
          newimg.toBlob((blob) => {
            releaseCanvasElement(newimg);
            orgimg.src = "";
            URL.revokeObjectURL(rawUrl);
            isLoading.value = false;

            if (blob) {
              resolve(URL.createObjectURL(blob));
            } else {
              errorMessage.value = "画像の縮小処理に失敗しました";
              reject(new Error("画像の縮小処理に失敗しました"));
            }
          }, outputType, 0.92);
        } else {
          orgimg.src = "";
          isLoading.value = false;
          resolve(rawUrl);
        }
      };

      orgimg.onerror = () => {
        orgimg.src = "";
        URL.revokeObjectURL(rawUrl);
        isLoading.value = false;
        errorMessage.value = "画像データの解析に失敗しました";
        reject(new Error("画像データの解析に失敗しました"));
      };

      orgimg.src = rawUrl;
    });
  };

  /**
   * データURLまたはBlobから画像をダウンロード
   * @param source データURLまたはBlob
   * @param filename ファイル名
   * @param format ファイル形式
   */
  const downloadImage = (
    source: string | Blob,
    filename: string,
    format: "png" | "jpg" = "png",
  ) => {
    const isBlob = source instanceof Blob;
    const url = isBlob ? URL.createObjectURL(source) : source;

    // ダウンロード用のリンク要素を作成
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}.${format}`;

    // リンクをクリック（ダウンロード開始）
    document.body.appendChild(link);
    link.click();

    // リンク要素を削除
    document.body.removeChild(link);

    // Blobから生成したObject URLを解放
    if (isBlob) {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  /**
   * 画像の共有（モバイル向け）
   * @param source データURLまたはBlob
   * @param title タイトル
   * @param format ファイル形式
   * @returns Promise<boolean> 共有成功時はtrue
   */
  const shareImage = async (
    source: string | Blob,
    title: string,
    format: "png" | "jpg" = "png",
  ): Promise<boolean> => {
    // Web Share APIが利用可能かチェック
    if (!navigator.share || !navigator.canShare) {
      errorMessage.value = "共有機能はこのブラウザでサポートされていません";
      return false;
    }

    try {
      // Blobを取得（すでにBlobならそのまま利用）
      const blob = source instanceof Blob
        ? source
        : await (await fetch(source)).blob();

      const mimeType = format === "jpg" ? "image/jpeg" : "image/png";

      // ファイルオブジェクトを作成
      const file = new File([blob], `${title}.${format}`, { type: mimeType });

      // 共有データを作成
      const shareData = {
        title: title,
        files: [file],
      };

      // 共有可能かチェック
      if (!navigator.canShare(shareData)) {
        errorMessage.value = "この内容は共有できません";
        return false;
      }

      // 共有ダイアログを表示
      await navigator.share(shareData);
      return true;
    } catch (error) {
      // ユーザーがキャンセルした場合はエラーとしない
      if (error instanceof Error && error.name === "AbortError") {
        return false;
      }

      // その他のエラー
      errorMessage.value = "共有中にエラーが発生しました";
      console.error("共有エラー:", error);
      return false;
    }
  };

  /**
   * カメラからの画像キャプチャ（モバイル向け）
   * @returns Promise<string | null> データURL
   */
  const captureFromCamera = (): Promise<string | null> => {
    return new Promise((resolve, reject) => {
      // 入力要素を作成
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.capture = "environment"; // 背面カメラを使用

      // 変更イベントのハンドラ
      input.onchange = async (e) => {
        const target = e.target as HTMLInputElement;
        if (target.files && target.files.length > 0) {
          try {
            // 選択されたファイルを読み込み
            const dataUrl = await loadImageFile(target.files[0]);
            resolve(dataUrl);
          } catch (error) {
            reject(error);
          }
        } else {
          // ファイルが選択されなかった場合
          resolve(null);
        }
      };

      // ファイル選択ダイアログを表示
      input.click();
    });
  };

  return {
    isLoading,
    errorMessage,
    loadImageFile,
    downloadImage,
    shareImage,
    captureFromCamera,
  };
}
