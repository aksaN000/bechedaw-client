import { useSyncExternalStore } from "react";
import { api } from "./api";
import type { AssistantCard, AssistantReply } from "./types";

export type AssistantItem = { id: string; title: string; image: string | null; price: number };
export type AssistantMessage = { role: "user" | "model"; text: string; cards?: AssistantCard[]; next?: string[]; failed?: boolean; about?: AssistantItem };
type State = { messages: AssistantMessage[]; busy: boolean };

const KEY = "bechedaw-assistant";
const EMPTY: State = { messages: [], busy: false };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try {
      state = { messages: JSON.parse(sessionStorage.getItem(KEY) ?? "[]"), busy: false };
    } catch {
      state = EMPTY;
    }
  }
  return state;
}

function write(next: State) {
  state = next;
  sessionStorage.setItem(KEY, JSON.stringify(next.messages.slice(-30)));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useAssistant = () => useSyncExternalStore(subscribe, read, () => EMPTY);

type Seeing = { item: AssistantItem | null; attached: boolean };
const NOTHING: Seeing = { item: null, attached: false };
let seeing: Seeing = NOTHING;
const seeingListeners = new Set<() => void>();

function setSeeing(next: Seeing) {
  seeing = next;
  seeingListeners.forEach((listener) => listener());
}

export const setAssistantItem = (item: AssistantItem | null) => setSeeing({ item, attached: Boolean(item) });
export const setAssistantAttached = (attached: boolean) => setSeeing({ ...seeing, attached: attached && Boolean(seeing.item) });

export const useAssistantSeeing = () =>
  useSyncExternalStore(
    (listener) => {
      seeingListeners.add(listener);
      return () => seeingListeners.delete(listener);
    },
    () => seeing,
    () => NOTHING,
  );

export async function askAssistant(question: string, listingId?: string | null) {
  const clean = question.trim();
  const current = read();
  if (!clean || current.busy) return;
  const about = listingId && seeing.item?.id === listingId && !current.messages.some((message) => message.about?.id === listingId) ? seeing.item : null;
  const history: AssistantMessage[] = [...current.messages.filter((message) => !message.failed), { role: "user", text: clean, ...(about ? { about } : {}) }];
  write({ messages: history, busy: true });
  try {
    const { data } = await api<AssistantReply>("/assistant", {
      method: "POST",
      body: { messages: history.slice(-12).map(({ role, text }) => ({ role, text: text.slice(0, 800) })), listingId: listingId ?? null },
    });
    write({ messages: [...read().messages, { role: "model", text: data.reply, cards: data.cards, next: data.next }], busy: false });
  } catch (error) {
    write({ messages: [...read().messages, { role: "model", text: (error as Error).message, failed: true }], busy: false });
  }
}

export const clearAssistant = () => write(EMPTY);

export function openAssistant(question?: string) {
  window.dispatchEvent(new CustomEvent<string | null>("assistant:open", { detail: question ?? null }));
}
