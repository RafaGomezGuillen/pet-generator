import { IonIcon } from "@ionic/react";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { moonOutline, sunnyOutline, desktopOutline } from "ionicons/icons";

const modes = {
  system: desktopOutline,
  light: sunnyOutline,
  dark: moonOutline,
};

type Mode = keyof typeof modes;

const AppearanceContext = createContext<{
  mode: Mode;
  setMode: (mode: Mode) => void;
}>({ mode: "system", setMode: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Mode>(() => {
    try {
      const saved = localStorage.getItem("appearance");
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      /* Private browsing */
    }
    return "system";
  });

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        mode === "system" ? (media.matches ? "dark" : "light") : mode;
    };

    apply();

    try {
      localStorage.setItem("appearance", mode);
    } catch {
      /* Session only */
    }

    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [mode]);
  return (
    <AppearanceContext value={{ mode, setMode }}>{children}</AppearanceContext>
  );
}

export function ThemeControl() {
  const { mode, setMode } = use(AppearanceContext);

  return (
    <div className="theme" role="group" aria-label="Appearance">
      {(Object.keys(modes) as Mode[]).map((key) => (
        <button
          key={key}
          title={key === "system" ? "Use device theme" : key + " theme"}
          aria-label={key + " theme"}
          aria-pressed={mode === key}
          onClick={() => setMode(key)}
        >
          <IonIcon aria-hidden="true" icon={modes[key]} />
          {key}
        </button>
      ))}
    </div>
  );
}
