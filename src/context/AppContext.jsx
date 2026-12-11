import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  blank,
  loadLocal,
  saveLocal,
  supabase,
  loadRemote,
  saveRemote,
} from "../services/store";
const Context = createContext(null);
export const useApp = () => useContext(Context);
export function Provider({ children }) {
  const [state, setState] = useState(blank),
    [user, setUser] = useState(null),
    [mode, setMode] = useState(null),
    [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const revision = useRef(0),
    locked = useRef(false),
    generation = useRef(0);
  useEffect(() => {
    if (!supabase) {
      if (sessionStorage.getItem("gyanomirai-mode") === "local") {
        try {
          setState(loadLocal());
          setMode("local");
        } catch (e) {
          setError(e.message);
        }
      }
      setLoading(false);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const ticket = ++generation.current;
      setUser(session?.user || null);
      if (!session) {
        if (sessionStorage.getItem("gyanomirai-mode") === "local") {
          try {
            setState(loadLocal());
            setMode("local");
          } catch (e) {
            setError(e.message);
          }
        } else {
          setMode(null);
          setState(blank());
        }
        setLoading(false);
        return;
      }
      sessionStorage.removeItem("gyanomirai-mode");
      setMode("cloud");
      setLoading(true);
      loadRemote(session.user.id)
        .then((r) => {
          if (ticket !== generation.current) return;
          revision.current = r.revision;
          setState(r.state);
          setError("");
        })
        .catch((e) => {
          if (ticket === generation.current) {
            setError(
              `Could not load account data: ${e.message}. Reload to retry.`,
            );
            setMode("load-error");
          }
        })
        .finally(() => {
          if (ticket === generation.current) setLoading(false);
        });
    });
    return () => {
      generation.current++;
      data.subscription.unsubscribe();
    };
  }, []);
  const enterLocal = () => {
    try {
      setState(loadLocal());
      setMode("local");
      sessionStorage.setItem("gyanomirai-mode", "local");
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };
  const commit = async (next, label) => {
    if (locked.current) throw Error("Please wait for the current save.");
    if (!["local", "cloud"].includes(mode))
      throw Error("Open a workspace before saving.");
    locked.current = true;
    setBusy(true);
    setError("");
    const updated = {
      ...next,
      activity: [
        { id: crypto.randomUUID(), label, at: new Date().toISOString() },
        ...next.activity,
      ].slice(0, 100),
    };
    try {
      if (mode === "cloud")
        revision.current = await saveRemote(updated, revision.current);
      else saveLocal(updated);
      setState(updated);
      return true;
    } catch (e) {
      setError(`Changes were not saved: ${e.message}`);
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  };
  const logout = async () => {
    sessionStorage.removeItem("gyanomirai-mode");
    if (supabase && user) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setError(error.message);
        return;
      }
    }
    setMode(null);
    setUser(null);
    setState(blank());
  };
  return (
    <Context.Provider
      value={{
        state,
        user,
        mode,
        loading,
        busy,
        error,
        setError,
        commit,
        enterLocal,
        logout,
        configured: !!supabase,
      }}
    >
      {children}
    </Context.Provider>
  );
}
