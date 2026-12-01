"use client";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import {
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signOut,
  type User,
} from "firebase/auth";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Brand } from "@/components/site";
import { firebaseAuth } from "@/lib/firebase";
import {
  api,
  ApiError,
  accountSchema,
  loadAccount,
  type Role,
} from "@/lib/api";
import { workspacePages } from "@/lib/workspace-pages";
import { WorkspaceContent } from "./workspace-content";

type Path = keyof typeof workspacePages;

function useIdentity() {
  const [state, setState] = useState<{ user?: User | null; error?: string }>(
    {},
  );
  useEffect(() => {
    try {
      return onAuthStateChanged(
        firebaseAuth(),
        (user) => setState({ user }),
        () => setState({ error: "Mechi could not restore your sign-in." }),
      );
    } catch {
      queueMicrotask(() =>
        setState({ error: "Firebase web configuration is unavailable." }),
      );
    }
  }, []);
  return state;
}

export function Workspace({ path }: { path: Path }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (attempt, error) =>
              attempt < 1 &&
              error instanceof ApiError &&
              (error.status === 0 || error.status >= 500),
            refetchOnWindowFocus: false,
            staleTime: 15000,
          },
        },
      }),
  );
  const { user, error } = useIdentity();
  return (
    <main className="workspace">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between">
        <Brand />
        <Link href="/">Mechi website</Link>
      </div>
      <QueryClientProvider client={client}>
        {error ? (
          <Gate title="Configuration unavailable" message={error} />
        ) : user === undefined ? (
          <Gate title="Restoring your session" />
        ) : user === null ? (
          <Gate
            title="Sign in to Mechi"
            action={
              <Link className="button" href="/login">
                Sign in
              </Link>
            }
          />
        ) : (
          <SignedIn key={user.uid} user={user} path={path} />
        )}
      </QueryClientProvider>
    </main>
  );
}

function Gate({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: React.ReactNode;
}) {
  return (
    <section className="panel mx-auto mt-6 max-w-xl">
      <h1>{title}</h1>
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {action && <div className="mt-4 flex flex-wrap gap-3">{action}</div>}
    </section>
  );
}

function SignedIn({ user, path }: { user: User; path: Path }) {
  const [verified, setVerified] = useState(
    user.emailVerified || !!user.phoneNumber,
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const account = useQuery({
    queryKey: ["account", user.uid],
    queryFn: () => loadAccount(user),
    enabled: verified,
    staleTime: Infinity,
  });
  const role: Role | null = path.startsWith("driver")
    ? "DRIVER"
    : path.startsWith("mechanic")
      ? "MECHANIC"
      : null;
  const granted = role !== null && account.data?.grantedRoles.includes(role);
  const access = useQuery({
    queryKey: ["role", user.uid, role],
    queryFn: () =>
      api(
        user,
        "auth/select-role",
        z.object({ role: z.string() }).refine((result) => result.role === role),
        { method: "POST", body: { role } },
      ),
    enabled: account.data?.status === "ACTIVE" && granted,
    retry: false,
    staleTime: Infinity,
  });

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(
        error instanceof ApiError
          ? error.message
          : "Mechi could not finish that action. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const logout = (
    <button
      type="button"
      className="button"
      disabled={busy}
      onClick={() =>
        run(async () => {
          if (
            verified &&
            account.data?.status === "ACTIVE" &&
            (await user.getIdTokenResult()).claims.auth_time
          ) {
            try {
              await api(user, "auth/revoke-sessions", z.unknown(), {
                method: "POST",
              });
            } catch (error) {
              if (!(error instanceof ApiError) || error.status !== 401)
                throw error;
            }
          }
          await signOut(firebaseAuth());
        })
      }
    >
      Sign out
    </button>
  );

  if (!verified)
    return (
      <Gate
        title="Verify your email"
        message={
          message ||
          "Follow the link in your verification email, then check again."
        }
        action={
          <>
            <button
              className="button"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await reload(user);
                  if (user.emailVerified) {
                    await user.getIdToken(true);
                    setVerified(true);
                  } else
                    setMessage("Your email is still awaiting verification.");
                })
              }
            >
              Check verification
            </button>
            <button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await sendEmailVerification(user);
                  setMessage("Verification email sent.");
                })
              }
            >
              Resend email
            </button>
            {logout}
          </>
        }
      />
    );
  if (account.isPending) return <Gate title="Loading your Mechi account" />;
  if (account.error)
    return (
      <Gate
        title="Account unavailable"
        message={
          message ||
          (account.error instanceof ApiError
            ? account.error.message
            : "Your account could not be loaded.")
        }
        action={
          <>
            <button className="button" onClick={() => account.refetch()}>
              Retry
            </button>
            {logout}
          </>
        }
      />
    );
  if (account.data?.status !== "ACTIVE")
    return (
      <Gate
        title="Account restricted"
        message="Contact Mechi support for help with your account."
        action={logout}
      />
    );
  if (!role)
    return (
      <Gate
        title="Choose your workspace"
        message={message}
        action={
          <>
            <Link className="button" href="/app/driver">
              Driver
            </Link>
            <Link className="button" href="/app/mechanic">
              Mechanic
            </Link>
            {logout}
          </>
        }
      />
    );

  async function enrol(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    await run(async () => {
      await api(user, "auth/enrol-role", accountSchema, {
        method: "POST",
        body: { role, ...data },
      });
      await account.refetch();
    });
  }
  if (!granted)
    return (
      <Gate
        title={
          role === "DRIVER"
            ? "Set up your Driver profile"
            : "Set up your Mechanic profile"
        }
        message={message}
        action={
          <form className="form w-full" onSubmit={enrol}>
            {role === "DRIVER" ? (
              <>
                <label>
                  First name
                  <input name="firstName" required maxLength={80} />
                </label>
                <label>
                  Last name
                  <input name="lastName" required maxLength={80} />
                </label>
              </>
            ) : (
              <label>
                Display name
                <input name="displayName" required maxLength={100} />
              </label>
            )}
            <button className="button" disabled={busy}>
              Create role profile
            </button>
            <Link href="/app">Choose another role</Link>
            {logout}
          </form>
        }
      />
    );
  if (access.error)
    return (
      <Gate
        title="Workspace unavailable"
        message={
          access.error instanceof ApiError
            ? access.error.message
            : "Mechi could not confirm access."
        }
        action={<Link href="/app">Choose another role</Link>}
      />
    );
  if (access.isPending) return <Gate title="Checking workspace access" />;

  return (
    <div className="workspace-inner">
      <nav className="panel workspace-nav" aria-label="Workspace navigation">
        {Object.entries(workspacePages)
          .filter(([key]) => key.startsWith(role.toLowerCase()))
          .map(([key, title]) => (
            <Link
              key={key}
              href={`/app/${key}`}
              aria-current={key === path ? "page" : undefined}
            >
              {title}
            </Link>
          ))}
        <Link href="/app">Switch workspace</Link>
        {logout}
      </nav>
      <section className="panel">
        <h1>{workspacePages[path]}</h1>
        {message && (
          <p className="notice problem" role="alert">
            {message}
          </p>
        )}
        <WorkspaceContent key={path} path={path} user={user} />
      </section>
    </div>
  );
}
