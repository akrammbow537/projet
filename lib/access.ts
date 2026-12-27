import "server-only";
import { cookies } from "next/headers";
import { GATE_COOKIE, gateOk } from "./gate";

export const hasAccess = async () => gateOk((await cookies()).get(GATE_COOKIE)?.value);
