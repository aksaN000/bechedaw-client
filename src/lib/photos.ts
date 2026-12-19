import credits from "@/data/photo-credits.json";

export type PhotoCredit = { category: string; title: string; image: string; sourcePage: string; license: string; author: string };

export const PHOTO_CREDITS = credits as PhotoCredit[];
export const scene = (match: string) => PHOTO_CREDITS.find((photo) => photo.category === "scene" && photo.title.toLowerCase().includes(match.toLowerCase())) ?? null;
