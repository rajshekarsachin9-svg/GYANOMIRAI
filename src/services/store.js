import { createClient } from "@supabase/supabase-js";
const rawUrl = import.meta.env.VITE_SUPABASE_URL,
  rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
function cleanEnv(v) {
  return typeof v === "string"
    ? v.trim().replace(/^["']|["']$/g, "").trim()
    : "";
}
function normalizeSupabaseUrl(v) {
  let s = cleanEnv(v);
  if (!s || /^(undefined|null|your[_-])/i.test(s)) return "";
  if (!/^https?:\/\//i.test(s)) {
    if (/^[a-z0-9]{15,30}$/i.test(s)) s = `https://${s}.supabase.co`;
    else if (s.includes(".")) s = `https://${s}`;
  }
  try {
    const parsed = new URL(s);
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    return parsed.origin;
  } catch {
    return "";
  }
}
function makeFetch(baseUrl) {
  return async (input, init) => {
    const reqUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const isBrowser = typeof window !== "undefined";
    const preferProxy =
      isBrowser &&
      reqUrl.startsWith(baseUrl) &&
      (import.meta.env.DEV ||
        /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) ||
        window.location.hostname.endsWith(".run.app"));
    if (preferProxy) {
      const proxyUrl = `${window.location.origin}/sb${reqUrl.slice(baseUrl.length)}`;
      try {
        const res = await fetch(
          input instanceof Request ? new Request(proxyUrl, input) : proxyUrl,
          init,
        );
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("text/html")) return res;
      } catch {
        // fall through to direct fetch
      }
    }
    try {
      return await fetch(input, init);
    } catch (err) {
      if (isBrowser && reqUrl.startsWith(baseUrl) && !preferProxy) {
        const proxyUrl = `${window.location.origin}/sb${reqUrl.slice(baseUrl.length)}`;
        const res = await fetch(
          input instanceof Request ? new Request(proxyUrl, input) : proxyUrl,
          init,
        );
        const ct = res.headers.get("content-type") || "";
        if (!ct.includes("text/html")) return res;
      }
      throw err;
    }
  };
}
function initSupabase() {
  const url = normalizeSupabaseUrl(rawUrl);
  const key = cleanEnv(rawKey);
  if (!url || !key || /^(undefined|null|your[_-])/i.test(key)) return null;
  try {
    return createClient(url, key, { global: { fetch: makeFetch(url) } });
  } catch {
    return null;
  }
}
export const supabase = initSupabase();
export const blank = () => ({
  profile: {
    name: "",
    education: "Undergraduate",
    degree: "",
    field: "",
    interests: "",
    weekly: 8,
    onboarded: false,
  },
  skills: {},
  favorites: [],
  target: null,
  roadmaps: [],
  active: null,
  activity: [],
});
export async function loadRemote(id) {
  const { data, error } = await supabase
    .from("profiles")
    .select("data,revision")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return { state: blank(), revision: 0 };
  const defaults = blank();
  const raw = data.data && typeof data.data === "object" ? data.data : {};
  return {
    state: {
      ...defaults,
      ...raw,
      profile: { ...defaults.profile, ...(raw.profile || {}) },
      skills: raw.skills || {},
      favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
      roadmaps: Array.isArray(raw.roadmaps) ? raw.roadmaps : [],
      activity: Array.isArray(raw.activity) ? raw.activity : [],
    },
    revision: data.revision ?? 0,
  };
}
export async function saveRemote(state, revision) {
  const { data, error } = await supabase.rpc("save_workspace", {
    payload: state,
    expected_revision: revision,
  });
  if (error) throw error;
  return data;
}
const LOCAL = "gyanomirai-local-v1";
export function loadLocal() {
  const raw = localStorage.getItem(LOCAL);
  if (!raw) return blank();
  const s = JSON.parse(raw);
  if (!s.profile || !Array.isArray(s.roadmaps) || !s.skills)
    throw Error(
      "Local data is invalid. Export or clear browser data before retrying.",
    );
  return s;
}
export function saveLocal(state) {
  localStorage.setItem(LOCAL, JSON.stringify(state));
}
