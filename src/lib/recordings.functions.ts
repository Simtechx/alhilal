import { createServerFn } from "@tanstack/react-start";
import { fetchLibrary } from "@/lib/recordings";

export const loadLibrary = createServerFn({ method: "GET" }).handler(async () => fetchLibrary());
