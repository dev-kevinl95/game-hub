import { sb } from "./db";

export type SiteSettings = {
  hero_title: string;
  hero_subtitle: string;
  hero_video_url: string;
};

const DEFAULTS: SiteSettings = {
  hero_title: "Selecciona un juego",
  hero_subtitle:
    "Elige un título y empieza a jugar al instante, sin descargas ni instalaciones, desde tu navegador.",
  hero_video_url: "",
};

export async function getSettings(): Promise<SiteSettings> {
  const { data, error } = await sb
    .from("site_settings")
    .select("key, value");

  if (error) {
    console.error("[settings] ERROR:", error.message, error.code);
    return { ...DEFAULTS };
  }
  console.log("[settings] ROWS:", JSON.stringify(data));
  if (!data || data.length === 0) return { ...DEFAULTS };

  const map = new Map<string, string>();
  for (const row of data) {
    map.set(row.key, row.value);
  }

  return {
    hero_title: map.get("hero_title") ?? DEFAULTS.hero_title,
    hero_subtitle: map.get("hero_subtitle") ?? DEFAULTS.hero_subtitle,
    hero_video_url: map.get("hero_video_url") ?? DEFAULTS.hero_video_url,
  };
}

export async function updateSettings(
  settings: Partial<SiteSettings>
): Promise<void> {
  const entries = Object.entries(settings).filter(
    ([, v]) => typeof v === "string"
  ) as [string, string][];
  if (entries.length === 0) return;

  for (const [key, value] of entries) {
    const { error } = await sb
      .from("site_settings")
      .upsert({ key, value, updated_at: new Date().toISOString() }, {
        onConflict: "key",
      });
    if (error) {
      if (error.message.includes("does not exist")) {
        throw new Error(
          "La tabla 'site_settings' no existe. Ejecuta el SQL de migración en Supabase Dashboard."
        );
      }
      throw error;
    }
  }
}
