import { useEffect, useRef, useState } from "react";
import { Download, FolderOpen, Save } from "lucide-react";
import { t } from "@/lib/i18n/core";
import type { WorkshopConfig } from "@/lib/standex/magnetic-workshop";
import {
  isMachineFileRetained,
  retainMachineFile,
  type AssetStorageMode,
} from "@/lib/standex/machine-assets";
import { exportWorkshopBundle } from "@/lib/standex/workshop-bundle";
import { Button } from "@/components/ui/button";

export function WorkshopSessionTools({
  config,
  progress,
  mode,
  onOpen,
}: {
  config: WorkshopConfig;
  progress: number;
  mode: AssetStorageMode;
  onOpen: (file: File) => Promise<void>;
}) {
  const key = config.machine?.assetKey;
  const current = useRef(key);
  current.current = key;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [retained, setRetained] = useState(() => (key ? isMachineFileRetained(key) : false));
  const open = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dismiss = (event: Event) => {
      if (menu.current?.open && event.target instanceof Node && !menu.current.contains(event.target))
        menu.current.open = false;
    };
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await action();
    } catch (e) {
      if (mounted.current) setMessage(t(e instanceof Error ? e.message : "Fichier illisible."));
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  return (
    <details ref={menu} className="mw-session-tools" onKeyDown={(event) => {
      if (event.key === "Escape" && menu.current?.open) {
        event.preventDefault();
        event.stopPropagation();
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    }}>
      <summary className="mw-button mw-secondary">
        <Save size={18} aria-hidden="true" />
        {t("Enregistrer / ouvrir")}
      </summary>
      <div className="panel-block">
        <p className="t-body">
          {t(
            "Gardez une démonstration complète sur votre ordinateur, sans envoyer de projet à Standex.",
          )}
        </p>
        <Button
          disabled={busy}
          onClick={() =>
            void run(async () => {
              const bundle = await exportWorkshopBundle(config, progress, mode);
              const url = URL.createObjectURL(
                new Blob([bundle], { type: "application/octet-stream" }),
              );
              const link = document.createElement("a");
              link.href = url;
              link.download =
                (config.machine?.fileName.replace(/\.[^.]+$/, "") || "montage") + ".sensorstudio";
              link.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            })
          }
        >
          <Download size={18} aria-hidden="true" />
          {t("Enregistrer la démonstration")}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => open.current?.click()}>
          <FolderOpen size={18} aria-hidden="true" />
          {t("Ouvrir une démonstration")}
        </Button>
        <input
          ref={open}
          type="file"
          accept=".sensorstudio"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) {
              if (menu.current) menu.current.open = false;
              void run(() => onOpen(file));
            }
          }}
        />
        {key && !key.startsWith("builtin:") && (
          <label className="t-label">
            <input
              type="checkbox"
              checked={retained}
              disabled={busy}
              onChange={(e) => {
                const value = e.target.checked;
                void run(async () => {
                  await retainMachineFile(key, value, mode);
                  if (current.current === key) setRetained(value);
                });
              }}
            />
            {t("Conserver ce modèle 3D dans ce navigateur")}
          </label>
        )}
        <p className="t-caption">
          {t(
            "Le fichier .sensorstudio contient le modèle, les positions et le mouvement. Il se rouvre dans Sensor Studio.",
          )}
        </p>
        {retained && (
          <p className="t-caption">
            {t(
              "La copie locale reste sur cet appareil. Pour changer d’ordinateur ou garder une sauvegarde, téléchargez la démonstration.",
            )}
          </p>
        )}
        {message && (
          <p className="notice-danger t-body" role="alert">
            {message}
          </p>
        )}
      </div>
    </details>
  );
}
