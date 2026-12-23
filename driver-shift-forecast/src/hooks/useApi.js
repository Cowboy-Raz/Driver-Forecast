import { useCallback, useEffect, useState } from "react";

const IDLE = { status: "idle", data: null, error: null };

/**
 * Run an async request and track it as a small state machine:
 *   idle -> loading -> success | error
 *
 * @param {(signal: AbortSignal) => Promise<any>} request  the async call to make
 * @param {string|null} key  a string that identifies the request; when it changes,
 *   the request re-runs. Pass null to stay idle (e.g. no search query yet).
 *
 * In-flight requests are aborted when the key changes or the component unmounts,
 * so a slow old response can never overwrite a newer one.
 */
export function useApi(request, key) {
  const [state, setState] = useState(key ? { ...IDLE, status: "loading" } : IDLE);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) {
      setState(IDLE);
      return undefined;
    }

    const controller = new AbortController();
    setState({ status: "loading", data: null, error: null });

    request(controller.signal)
      .then((data) => setState({ status: "success", data, error: null }))
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({ status: "error", data: null, error });
      });

    return () => controller.abort();
    // `request` is intentionally left out: callers create it inline on every
    // render, and `key` already captures everything the request depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
