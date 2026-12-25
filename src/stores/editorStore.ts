import { defineStore } from "pinia";
import { markRaw } from "vue";
import { disposeFabricObject } from "../lib/common";
import type { EditorState } from "../types";

// Fabric.jsをインポート
import { Canvas, Textbox } from "fabric";

// エディタストア
export const useEditorStore = defineStore("editor", {
  state: (): EditorState => ({
    // キャンバス
    canvas: null,
    // 背景画像
    backgroundImage: null,
    // 選択中のオブジェクト
    selectedObject: null,
    // 編集中フラグ
    isEditing: false,
  }),

  getters: {
    // キャンバスが初期化されているか
    isCanvasInitialized: (state) => !!state.canvas,

    // 背景画像が設定されているか
    hasBackgroundImage: (state) => !!state.backgroundImage,

    // オブジェクトが選択されているか
    hasSelection: (state) => !!state.selectedObject,

    // 選択中のオブジェクトがテキストか
    isTextSelected: (state) => {
      return state.selectedObject && state.selectedObject.type === "textbox";
    },

    // 選択中のオブジェクトが矩形か
    isRectSelected: (state) => {
      return state.selectedObject && state.selectedObject.type === "rect";
    },
  },

  actions: {
    // キャンバスの設定
    setCanvas(canvas: Canvas | null) {
      this.canvas = canvas ? markRaw(canvas) : null;
    },

    // 背景画像の設定
    setBackgroundImage(imageUrl: string | null) {
      if (this.backgroundImage === imageUrl) return;
      if (this.backgroundImage && this.backgroundImage.startsWith("blob:")) {
        URL.revokeObjectURL(this.backgroundImage);
      }
      this.backgroundImage = imageUrl;
    },

    // 選択オブジェクトの設定
    setSelectedObject(object: any | null) {
      this.selectedObject = object ? markRaw(object) : null;
    },

    // 編集状態の設定
    setEditingState(isEditing: boolean) {
      this.isEditing = isEditing;
    },

    // 選択オブジェクトの削除
    deleteSelectedObject() {
      if (!this.canvas || !this.selectedObject) return;

      const target = this.selectedObject;
      this.canvas.remove(target);
      this.setSelectedObject(null);
      disposeFabricObject(target);
      this.canvas.requestRenderAll();
    },

    // 選択オブジェクトの複製
    duplicateSelectedObject() {
      if (!this.canvas || !this.selectedObject) return;

      this.selectedObject.clone().then((cloned: Textbox) => {
        // 少しオフセットして配置
        cloned.set({
          left: (this.selectedObject?.left || 0) + 20,
          top: (this.selectedObject?.top || 0) + 20,
          evented: true,
          editable: true,
        });

        this.canvas?.add(markRaw(cloned));
        this.canvas?.setActiveObject(cloned);
        this.canvas?.requestRenderAll();

        // 選択状態を更新
        this.setSelectedObject(cloned);
      });
    },

    // 選択オブジェクトを前面に移動
    bringForward() {
      if (!this.canvas || !this.selectedObject) return;

      this.canvas.bringObjectForward(this.selectedObject);
      this.canvas.requestRenderAll();
    },

    // 選択オブジェクトを背面に移動
    sendBackward() {
      if (!this.canvas || !this.selectedObject) return;

      this.canvas.sendObjectBackwards(this.selectedObject);
      this.canvas.requestRenderAll();
    },

    // 選択オブジェクトを最前面に移動
    bringToFront() {
      if (!this.canvas || !this.selectedObject) return;

      this.canvas.bringObjectToFront(this.selectedObject);
      this.canvas.requestRenderAll();
    },

    // 選択オブジェクトを最背面に移動
    sendToBack() {
      if (!this.canvas || !this.selectedObject) return;

      this.canvas.sendObjectToBack(this.selectedObject);
      this.canvas.requestRenderAll();
    },

    // キャンバスのクリア
    clearCanvas() {
      if (!this.canvas) return;

      // 各オブジェクトのキャッシュCanvasを明示的に解放
      for (const obj of this.canvas.getObjects()) {
        disposeFabricObject(obj);
      }
      if (this.canvas.backgroundImage) {
        disposeFabricObject(this.canvas.backgroundImage);
      }

      // キャンバスをクリア
      this.canvas.clear();
      this.setBackgroundImage(null);
      this.setSelectedObject(null);
      this.canvas.requestRenderAll();
    },
  },
});
