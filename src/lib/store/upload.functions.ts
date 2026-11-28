import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validateFile } from "./model";
export const uploadOrderFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: FormData) => data)
  .handler(async ({ data, context }) => {
    const file = data.get("file");
    if (!(file instanceof File)) throw new Error("Pilih file terlebih dahulu");
    validateFile(file);
    const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    const pdf = head[0] === 37 && head[1] === 80 && head[2] === 68 && head[3] === 70;
    const png = head[0] === 137 && head[1] === 80 && head[2] === 78 && head[3] === 71;
    const jpg = head[0] === 255 && head[1] === 216 && head[2] === 255;
    if (!(
      (file.type === "application/pdf" && pdf) ||
      (file.type === "image/png" && png) ||
      (file.type === "image/jpeg" && jpg)
    ))
      throw new Error("Isi file tidak sesuai format JPG, PNG, atau PDF");
    const path = `${context.userId}/${crypto.randomUUID()}.${pdf ? "pdf" : png ? "png" : "jpg"}`;
    const { error } = await context.supabase.storage
      .from("order-files")
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error("File gagal disimpan. Silakan coba lagi.");
    return path;
  });
