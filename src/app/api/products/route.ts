import { route } from "@/lib/http";
import { store } from "@/lib/store";
export const GET = route(async () => ({ inventory: await store().list("inventory") }));
