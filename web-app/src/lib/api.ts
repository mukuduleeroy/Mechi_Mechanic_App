import type { User } from "firebase/auth";
import { z } from "zod";
import { firebaseAuth } from "./firebase";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code?: string,
  ) {
    super(
      status === 401
        ? "Your session has expired. Sign in again."
        : status === 403
          ? "This action is unavailable for your account."
          : status >= 500 || status === 0
            ? "Mechi could not connect. Try again shortly."
            : status === 429
              ? "Too many requests. Try again shortly."
              : status === 409
                ? "This change conflicts with existing information."
                : "Mechi could not complete this request. Check your details and try again.",
    );
  }
}

const errorResponse = z.object({ code: z.string().optional() });

export async function api<S extends z.ZodType>(
  user: User,
  endpoint: string,
  schema: S,
  options: {
    method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
    body?: object;
    signal?: AbortSignal;
  } = {},
): Promise<z.output<S>> {
  const base = process.env.NEXT_PUBLIC_MECHI_API_URL;
  if (!base) throw new Error("The Mechi API URL is unavailable.");
  const url = new URL(base);
  const local = ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    throw new Error("The Mechi API requires HTTPS outside local development.");
  }
  const { method = "GET", body, signal } = options;
  const request = async (force: boolean) => {
    const token = await user.getIdToken(force);
    if (firebaseAuth().currentUser?.uid !== user.uid) throw new ApiError(401);
    try {
      return await fetch(`${base.replace(/\/$/, "")}/${endpoint}`, {
        method,
        signal,
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(body && { "Content-Type": "application/json" }),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new ApiError(0);
    }
  };
  let response = await request(false);
  if (response.status === 401 && method === "GET")
    response = await request(true);
  if (!response.ok) {
    const parsed = errorResponse.safeParse(
      await response.json().catch(() => null),
    );
    throw new ApiError(response.status, parsed.data?.code);
  }
  if (firebaseAuth().currentUser?.uid !== user.uid) throw new ApiError(401);
  return schema.parse(
    response.status === 204 ? undefined : await response.json(),
  );
}

export const roleSchema = z.enum(["DRIVER", "MECHANIC"]);
export type Role = z.infer<typeof roleSchema>;
export const accountSchema = z.object({
  id: z.string(),
  status: z.string(),
  grantedRoles: z.array(z.string()),
  roleContexts: z.array(
    z.object({
      role: z.string(),
      profileComplete: z.boolean(),
      canPerformMechanicWork: z.boolean(),
    }),
  ),
});
export async function loadAccount(user: User) {
  try {
    const account = await api(user, "auth/me", accountSchema);
    return account.status === "ACTIVE"
      ? api(user, "auth/sync-identity", accountSchema, { method: "POST" })
      : account;
  } catch (error) {
    if (error instanceof ApiError && error.code === "ACCOUNT_UNPROVISIONED") {
      return api(user, "auth/bootstrap", accountSchema, { method: "POST" });
    }
    throw error;
  }
}
