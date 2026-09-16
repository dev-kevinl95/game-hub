import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function PUT(request: NextRequest) {
  const auth = request.headers.get("authorization");
  if (!verifyToken(auth?.startsWith("Bearer ") ? auth.slice(7) : null)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  if (!form) {
    return Response.json({ error: "Formulario inválido" }, { status: 400 });
  }

  const heroTitle = (form.get("hero_title") as string)?.trim();
  const heroSubtitle = (form.get("hero_subtitle") as string)?.trim();
  const heroVideoUrl = (form.get("hero_video_url") as string)?.trim() ?? "";

  try {
    const updates: Partial<Record<string, string>> = {};

    if (heroTitle !== undefined) updates.hero_title = heroTitle;
    if (heroSubtitle !== undefined) updates.hero_subtitle = heroSubtitle;

    if (heroVideoUrl !== "" && !/^(https?:\/\/|\/)/i.test(heroVideoUrl)) {
      return Response.json(
        { error: "El video debe ser una URL o una ruta local (ej: /images/sitemedia/hero-video.mp4)" },
        { status: 400 }
      );
    }
    updates.hero_video_url = heroVideoUrl;

    await updateSettings(updates);
    const updated = await getSettings();
    return Response.json({ ok: true, settings: updated });
  } catch (err) {
    console.error("Error en PUT /api/admin/settings:", err);
    const message =
      err instanceof Error ? err.message : "Error al guardar la configuración";
    return Response.json({ error: message }, { status: 500 });
  }
}