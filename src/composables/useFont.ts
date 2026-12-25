interface Config {
  kitId: string;
  scriptTimeout?: number;
  async: boolean;
  loading?: () => void;
  active?: () => void;
  inactive?: () => void;
}
declare global {
  interface Window {
    Typekit: {
      load: (config: Config) => void;
    };
  }
}

type FontLoadStatus = "idle" | "loading" | "active" | "inactive";

// アプリ全体でTypekitの読み込みを1回に制限するための状態
let fontLoadStatus: FontLoadStatus = "idle";
let activeCallbacks: Array<() => void> = [];
let inactiveCallbacks: Array<() => void> = [];

export function useFont() {
  const loadFont = function(d: Document, config: Config) {
    if (!config.kitId) {
      config.inactive?.();
      return;
    }

    if (fontLoadStatus === "active") {
      config.active?.();
      return;
    }

    if (fontLoadStatus === "inactive") {
      config.inactive?.();
      return;
    }

    if (config.active) activeCallbacks.push(config.active);
    if (config.inactive) inactiveCallbacks.push(config.inactive);

    if (fontLoadStatus === "loading") {
      return;
    }

    fontLoadStatus = "loading";

    const flushCallbacks = (status: "active" | "inactive") => {
      fontLoadStatus = status;
      const callbacks = status === "active" ? activeCallbacks : inactiveCallbacks;
      activeCallbacks = [];
      inactiveCallbacks = [];
      for (const cb of callbacks) {
        cb();
      }
    };

    const h = d.documentElement;
    const t = setTimeout(function() {
      h.className = h.className.replace(/\bwf-loading\b/g, "")
        + " wf-inactive";
      if (fontLoadStatus === "loading") {
        flushCallbacks("inactive");
      }
    }, config.scriptTimeout);

    const tk = d.createElement("script");
    const s = d.getElementsByTagName("script")[0];
    h.className += " wf-loading";
    tk.src = "https://use.typekit.net/" + config.kitId + ".js";
    tk.async = true;
    tk.onload = () => {
      clearTimeout(t);
      try {
        (window as Window).Typekit.load({
          ...config,
          active: () => flushCallbacks("active"),
          inactive: () => flushCallbacks("inactive"),
        });
      } catch (e: unknown) {
        console.log("Typekit load error:", e);
        flushCallbacks("inactive");
      }
    };
    tk.onerror = () => {
      clearTimeout(t);
      console.log("Typekit script load error");
      h.className = h.className.replace(/\bwf-loading\b/g, "") + " wf-inactive";
      flushCallbacks("inactive");
    };
    s.parentNode?.insertBefore(tk, s);
  };

  return {
    loadFont,
  };
}
