import { api } from "./api";

const LONG_EDGE = 1400;

export async function prepareImage(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Choose a JPG, PNG or WebP image");
  if (file.size > 12 * 1024 * 1024) throw new Error("The image must be smaller than 12 MB");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export async function uploadImage(file: File) {
  const image = await prepareImage(file);
  const { data } = await api<{ url: string }>("/uploads/image", { method: "POST", body: { image }, auth: false });
  return data.url;
}
