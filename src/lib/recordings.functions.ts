import { createServerFn } from "@tanstack/react-start";
import { fetchLibrary, fetchRecent } from "@/lib/recordings";

export const loadLibrary = createServerFn({ method: "GET" }).handler(async () => fetchLibrary());
export const loadRecent = createServerFn({ method: "GET" }).handler(async () => fetchRecent());
