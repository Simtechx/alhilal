export type PwaUpdateStatus = "idle" | "checking" | "downloading" | "ready" | "applying";

type Listener = (status: PwaUpdateStatus) => void;

const listeners = new Set<Listener>();
let status: PwaUpdateStatus = "idle";
let registration: ServiceWorkerRegistration | null = null;
let watching = false;
let periodicId: number | undefined;

function emit(next: PwaUpdateStatus) {
  status = next;
  for (const listener of listeners) listener(status);
}

export function getPwaUpdateStatus() {
  return status;
}

export function subscribePwaUpdate(listener: Listener) {
  listeners.add(listener);
  listener(status);
  return () => {
    listeners.delete(listener);
  };
}

function watchWorker(worker: ServiceWorker | null) {
  if (!worker) return;
  const onState = () => {
    if (worker.state === "installed" && navigator.serviceWorker.controller) {
      emit("ready");
    } else if (worker.state === "installing") {
      emit("downloading");
    }
  };
  worker.addEventListener("statechange", onState);
  onState();
}

function onUpdateFound() {
  const installing = registration?.installing ?? null;
  if (!installing) return;
  emit("downloading");
  watchWorker(installing);
}

export async function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return null;
  if (registration) return registration;

  try {
    registration = await navigator.serviceWorker.register("/sw.js");
  } catch {
    return null;
  }

  if (registration.waiting && navigator.serviceWorker.controller) {
    emit("ready");
  }

  if (!watching) {
    watching = true;
    registration.addEventListener("updatefound", onUpdateFound);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (status === "applying") window.location.reload();
    });
  }

  return registration;
}

/** Ask the browser to fetch a fresh service worker and surface download / ready states. */
export async function checkForServiceWorkerUpdate() {
  if (!("serviceWorker" in navigator)) return false;
  emit("checking");
  const reg = registration ?? (await registerServiceWorker());
  if (!reg) {
    emit("idle");
    return false;
  }
  try {
    await reg.update();
  } catch {
    emit(reg.waiting && navigator.serviceWorker.controller ? "ready" : "idle");
    return false;
  }
  if (reg.waiting && navigator.serviceWorker.controller) {
    emit("ready");
    return true;
  }
  if (reg.installing) {
    emit("downloading");
    return true;
  }
  emit("idle");
  return false;
}

/** Activate the waiting worker and reload once it controls the page. */
export function applyServiceWorkerUpdate() {
  const waiting = registration?.waiting;
  if (!waiting) {
    window.location.reload();
    return;
  }
  emit("applying");
  waiting.postMessage({ type: "SKIP_WAITING" });
  window.setTimeout(() => {
    if (status === "applying") window.location.reload();
  }, 2500);
}

/** Periodic and focus checks so an installed app notices a deploy without a manual refresh. */
export function startPwaUpdatePolling(intervalMs = 1000 * 60 * 30) {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return () => {};

  void registerServiceWorker().then(() => {
    void checkForServiceWorkerUpdate();
  });

  const onFocus = () => {
    void checkForServiceWorkerUpdate();
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") void checkForServiceWorkerUpdate();
  };

  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onVisible);
  periodicId = window.setInterval(() => {
    void checkForServiceWorkerUpdate();
  }, intervalMs);

  return () => {
    window.removeEventListener("focus", onFocus);
    document.removeEventListener("visibilitychange", onVisible);
    if (periodicId != null) window.clearInterval(periodicId);
  };
}

export function pwaUpdateLabel(current: PwaUpdateStatus) {
  switch (current) {
    case "checking":
      return "Checking for updates…";
    case "downloading":
      return "Downloading update…";
    case "ready":
      return "Update ready";
    case "applying":
      return "Applying update…";
    default:
      return "";
  }
}
