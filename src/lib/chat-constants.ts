export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mitarima-chat";

export const OPEN_CHAT_EVENT = "mitarima-open-chat";

export function openMiTarimaChat(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToCalculator() {
  if (typeof window === "undefined") return;
  const el = document.getElementById("calculadora");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora/";
  }
}
