import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/settings";
import { sb } from "@/lib/db";

export const dynamic = "force-dynamic";

const SITE_MEDIA_BUCKET = "site-media";

const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10MB

async function ensureBucket(): Promise<string | null> {
  const { data: buckets, error: listError } =
    await sb.storage.listBuckets();
  if (listError) return `Error al listar buckets: ${listError.message}`;

  const exists = buckets?.some((b) => b.name === SITE_MEDIA_BUCKET);
  if (exists) return null;

  const { error: createError } = await sb.storage.createBucket(
    SITE_MEDIA_BUCKET,
    { public: true, fileSizeLimit: 50 * 1024 * 1024 }
  );
  if (createError)
    return `No se pudo crear el bucket "${SITE_MEDIA_BUCKET}": ${createError.message}`;
  return null;
}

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
  const heroVideo = form.get("hero_video") as File | null;
  const removeVideo = form.get("remove_video") === "true";

  try {
    const current = await getSettings();
    const updates: Partial<Record<string, string>> = {};

    if (heroTitle !== undefined) updates.hero_title = heroTitle;
    if (heroSubtitle !== undefined) updates.hero_subtitle = heroSubtitle;

    // Handle video removal
    if (removeVideo) {
      updates.hero_video_url = "";
      if (current.hero_video_url) {
        try {
          const oldPath = current.hero_video_url.split("/").pop() ?? "";
          if (oldPath) {
            await sb.storage.from(SITE_MEDIA_BUCKET).remove([`hero/${oldPath}`]);
          }
        } catch {
          // Ignore storage cleanup errors
        }
      }
    }

    // Handle video upload
    if (heroVideo && heroVideo.size > 0) {
      if (!ALLOWED_VIDEO_TYPES.has(heroVideo.type)) {
        return Response.json(
          { error: "El video debe ser MP4 o WebM" },
          { status: 400 }
        );
      }
      if (heroVideo.size > MAX_VIDEO_SIZE) {
        return Response.json(
          { error: "El video no puede superar 10MB" },
          { status: 400 }
        );
      }

      // Ensure bucket exists (auto-create if needed)
      const bucketError = await ensureBucket();
      if (bucketError) {
        return Response.json({ error: bucketError }, { status: 500 });
      }

      // Delete old video if exists
      if (current.hero_video_url) {
        try {
          const oldPath = current.hero_video_url.split("/").pop() ?? "";
          if (oldPath) {
            await sb.storage.from(SITE_MEDIA_BUCKET).remove([`hero/${oldPath}`]);
          }
        } catch {
          // Ignore cleanup errors
        }
      }

      const ext = heroVideo.type === "video/webm" ? ".webm" : ".mp4";
      const filename = `hero-video${ext}`;
      const objectPath = `hero/${filename}`;

      const { error } = await sb.storage
        .from(SITE_MEDIA_BUCKET)
        .upload(objectPath, Buffer.from(await heroVideo.arrayBuffer()), {
          contentType: heroVideo.type,
          upsert: true,
        });

      if (error) {
        return Response.json(
          { error: `No se pudo subir el video: ${error.message}` },
          { status: 500 }
        );
      }

      const { data: urlData } = sb.storage
        .from(SITE_MEDIA_BUCKET)
        .getPublicUrl(objectPath);

      updates.hero_video_url = urlData.publicUrl;
    }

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
