"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "firebase/auth";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import type { workspacePages } from "@/lib/workspace-pages";

const driver = z.object({
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  contactPreference: z.string().nullish(),
});
const mechanic = z.object({
  displayName: z.string(),
  bio: z.string().nullish(),
  experienceYears: z.number().nullish(),
  verificationStatus: z.string(),
  availability: z.string(),
  editable: z.boolean(),
  reason: z.string().nullish(),
});
const vehicle = z.object({
  id: z.string(),
  make: z.string(),
  model: z.string(),
  year: z.number(),
  plate: z.string(),
  colour: z.string(),
  variantId: z.string().nullish(),
});
const qualification = z.object({
  id: z.string(),
  title: z.string(),
  institution: z.string(),
  verificationStatus: z.string(),
});
const area = z.object({
  id: z.string(),
  name: z.string(),
  region: z.string(),
  selected: z.boolean(),
  active: z.boolean(),
});
const category = z.object({
  id: z.string(),
  name: z.string(),
  active: z.boolean(),
});
const selection = z.object({
  categoryId: z.string(),
  approvalStatus: z.string(),
  category: z.object({ name: z.string() }),
});
const availability = z.object({
  status: z.string(),
  autoAvailable: z.boolean(),
  eligible: z.boolean(),
  reason: z.string().nullish(),
});
const job = z.object({
  id: z.string(),
  status: z.string(),
  serviceSnapshot: z.object({ name: z.string() }).nullish(),
});

const label = (value: string) =>
  value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^./, (letter) => letter.toUpperCase());
const message = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : "Mechi could not load or save this information. Try again.";

function Data<S extends z.ZodType>({
  user,
  path,
  schema,
  children,
}: {
  user: User;
  path: string;
  schema: S;
  children: (value: z.output<S>) => React.ReactNode;
}) {
  const result = useQuery({
    queryKey: [user.uid, path],
    queryFn: ({ signal }) => api(user, path, schema, { signal }),
  });
  if (result.isPending)
    return (
      <div
        className="records"
        role="status"
        aria-label="Loading workspace information"
      >
        <div className="h-12 rounded-mechi bg-mechi-canvas" />
        <div className="h-12 rounded-mechi bg-mechi-canvas" />
      </div>
    );
  if (result.isError)
    return (
      <div className="notice problem" role="alert">
        {message(result.error)}{" "}
        <button
          type="button"
          className="underline"
          onClick={() => result.refetch()}
        >
          Retry
        </button>
      </div>
    );
  return children(result.data);
}

type Change = {
  path: string;
  method: "PATCH" | "POST" | "PUT" | "DELETE";
  body?: object;
};
function useChange(user: User) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ path, method, body }: Change) =>
      api(user, path, z.unknown(), { method, body }),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: [user.uid] });
    },
  });
}
function Result({ error, success }: { error: unknown; success: boolean }) {
  if (error)
    return (
      <p className="notice problem" role="alert">
        {message(error)}
      </p>
    );
  return success ? (
    <p className="notice" role="status">
      Changes saved.
    </p>
  ) : null;
}
function values(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  return new FormData(event.currentTarget);
}
const field = (data: FormData, key: string) =>
  String(data.get(key) ?? "").trim();

function DriverProfile({
  user,
  profile,
}: {
  user: User;
  profile: z.infer<typeof driver>;
}) {
  const change = useChange(user);
  return (
    <form
      className="form"
      onSubmit={(event) => {
        const data = values(event);
        change.mutate({
          path: "drivers/me",
          method: "PATCH",
          body: {
            firstName: field(data, "firstName"),
            lastName: field(data, "lastName"),
            contactPreference: profile.contactPreference ?? null,
          },
        });
      }}
    >
      <label>
        First name
        <input
          name="firstName"
          defaultValue={profile.firstName ?? ""}
          required
          maxLength={80}
        />
      </label>
      <label>
        Last name
        <input
          name="lastName"
          defaultValue={profile.lastName ?? ""}
          required
          maxLength={80}
        />
      </label>
      <button className="button" disabled={change.isPending}>
        Save profile
      </button>
      <Result error={change.error} success={change.isSuccess} />
    </form>
  );
}

function Vehicles({
  user,
  records,
}: {
  user: User;
  records: z.infer<typeof vehicle>[];
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const change = useChange(user);
  const selected = records.find((item) => item.id === editing);
  const add = editing === "new";
  return (
    <>
      {!records.length && (
        <p className="notice">You have no registered vehicles.</p>
      )}
      <ul className="records">
        {records.map((item) => (
          <li key={item.id}>
            <strong>
              {item.make} {item.model} · {item.year}
            </strong>
            {item.plate} · {item.colour}{" "}
            <button
              type="button"
              className="underline"
              onClick={() => {
                change.reset();
                setEditing(item.id);
              }}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="button mt-4"
        onClick={() => {
          change.reset();
          setEditing("new");
        }}
      >
        Add a vehicle
      </button>
      {(add || selected) && (
        <form
          key={editing}
          className="form"
          onSubmit={(event) => {
            const data = values(event);
            change.mutate(
              {
                path: add ? "vehicles" : `vehicles/${selected!.id}`,
                method: add ? "POST" : "PATCH",
                body: {
                  ...(add && { id: crypto.randomUUID() }),
                  ...(selected?.variantId
                    ? { variantId: selected.variantId }
                    : {
                        make: field(data, "make"),
                        model: field(data, "model"),
                      }),
                  year: Number(data.get("year")),
                  plate: field(data, "plate"),
                  colour: field(data, "colour"),
                },
              },
              { onSuccess: () => setEditing(null) },
            );
          }}
        >
          {!selected?.variantId && (
            <>
              <label>
                Make
                <input
                  name="make"
                  required
                  maxLength={80}
                  defaultValue={selected?.make}
                />
              </label>
              <label>
                Model
                <input
                  name="model"
                  required
                  maxLength={80}
                  defaultValue={selected?.model}
                />
              </label>
            </>
          )}
          <label>
            Year
            <input
              name="year"
              type="number"
              required
              min={1886}
              max={2200}
              defaultValue={selected?.year}
            />
          </label>
          <label>
            Registration
            <input
              name="plate"
              required
              maxLength={40}
              pattern="[A-Za-z0-9 \-]+"
              defaultValue={selected?.plate}
            />
          </label>
          <label>
            Colour
            <input
              name="colour"
              required
              maxLength={40}
              defaultValue={selected?.colour}
            />
          </label>
          <button className="button" disabled={change.isPending}>
            Save vehicle
          </button>
          <button
            type="button"
            className="justify-self-start underline"
            onClick={() => {
              change.reset();
              setEditing(null);
            }}
          >
            Cancel
          </button>
        </form>
      )}
      <Result error={change.error} success={change.isSuccess} />
    </>
  );
}

function ProfessionalProfile({
  user,
  profile,
}: {
  user: User;
  profile: z.infer<typeof mechanic>;
}) {
  const change = useChange(user);
  if (!profile.editable)
    return (
      <p className="notice">
        {profile.displayName} · {label(profile.verificationStatus)}. Your
        profile is read-only during this stage.
      </p>
    );
  return (
    <form
      className="form"
      onSubmit={(event) => {
        const data = values(event);
        const years = field(data, "experienceYears");
        change.mutate({
          path: "mechanics/me",
          method: "PATCH",
          body: {
            displayName: field(data, "displayName"),
            bio: field(data, "bio") || null,
            experienceYears: years === "" ? null : Number(years),
          },
        });
      }}
    >
      <label>
        Display name
        <input
          name="displayName"
          required
          maxLength={100}
          defaultValue={profile.displayName}
        />
      </label>
      <label>
        Biography
        <input name="bio" maxLength={1500} defaultValue={profile.bio ?? ""} />
      </label>
      <label>
        Years of experience
        <input
          name="experienceYears"
          type="number"
          min={0}
          max={80}
          defaultValue={profile.experienceYears ?? ""}
        />
      </label>
      <button className="button" disabled={change.isPending}>
        Save profile
      </button>
      <Result error={change.error} success={change.isSuccess} />
    </form>
  );
}
function Qualifications({
  user,
  editable,
  records,
}: {
  user: User;
  editable: boolean;
  records: z.infer<typeof qualification>[];
}) {
  const change = useChange(user);
  return (
    <>
      <p className="notice">
        Add your qualifications here. Use the mobile app to upload private
        supporting documents.
      </p>
      <ul className="records">
        {records.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong>
            {item.institution} · {label(item.verificationStatus)}
          </li>
        ))}
      </ul>
      {!records.length && <p className="notice">No qualifications added.</p>}
      {editable && (
        <form
          className="form"
          onSubmit={(event) => {
            const form = event.currentTarget;
            const data = values(event);
            change.mutate(
              {
                path: "mechanics/me/qualifications",
                method: "POST",
                body: {
                  title: field(data, "title"),
                  institution: field(data, "institution"),
                },
              },
              { onSuccess: () => form.reset() },
            );
          }}
        >
          <label>
            Qualification
            <input name="title" required maxLength={150} />
          </label>
          <label>
            Institution
            <input name="institution" required maxLength={150} />
          </label>
          <button className="button" disabled={change.isPending}>
            Add qualification
          </button>
          <Result error={change.error} success={change.isSuccess} />
        </form>
      )}
    </>
  );
}

function SelectionForm({
  user,
  endpoint,
  title,
  options,
  editable,
}: {
  user: User;
  endpoint: string;
  title: string;
  options: { id: string; name: string; selected: boolean }[];
  editable: boolean;
}) {
  const change = useChange(user);
  return (
    <form
      className="form"
      onSubmit={(event) => {
        const data = values(event);
        change.mutate({
          path: endpoint,
          method: "PUT",
          body: { ids: data.getAll("id") },
        });
      }}
    >
      <fieldset className="grid gap-2">
        <legend className="font-bold">{title}</legend>
        {options.map((option) => (
          <label className="choice" key={option.id}>
            <input
              type="checkbox"
              name="id"
              value={option.id}
              defaultChecked={option.selected}
              disabled={!editable || change.isPending}
            />
            {option.name}
          </label>
        ))}
      </fieldset>
      {editable && (
        <button className="button" disabled={change.isPending}>
          Save {title.toLowerCase()}
        </button>
      )}
      <Result error={change.error} success={change.isSuccess} />
    </form>
  );
}

function Availability({
  user,
  data,
}: {
  user: User;
  data: z.infer<typeof availability>;
}) {
  const change = useChange(user);
  return (
    <>
      <p className="notice">
        Status: {label(data.status)}.{" "}
        {data.autoAvailable
          ? "Automatic availability enabled."
          : "Automatic availability disabled."}
      </p>
      <p className="notice">
        Open the mobile app to share your location and go available for
        dispatch.
      </p>
      {data.autoAvailable && (
        <button
          className="button mt-4"
          disabled={change.isPending}
          onClick={() =>
            change.mutate({
              path: "mechanics/me/availability",
              method: "PATCH",
              body: { status: "OFFLINE" },
            })
          }
        >
          Go offline
        </button>
      )}
      <Result error={change.error} success={change.isSuccess} />
    </>
  );
}

export function WorkspaceContent({
  path,
  user,
}: {
  path: keyof typeof workspacePages;
  user: User;
}) {
  switch (path) {
    case "driver":
      return (
        <Data user={user} path="drivers/me" schema={driver}>
          {(profile) => (
            <>
              <p className="notice">
                Welcome{profile.firstName ? `, ${profile.firstName}` : ""}.
              </p>
              <Link href="/app/driver/vehicles" className="button mt-4">
                Manage vehicles
              </Link>
            </>
          )}
        </Data>
      );
    case "driver/vehicles":
      return (
        <Data user={user} path="vehicles" schema={z.array(vehicle)}>
          {(records) => <Vehicles user={user} records={records} />}
        </Data>
      );
    case "driver/profile":
      return (
        <Data user={user} path="drivers/me" schema={driver}>
          {(profile) => <DriverProfile user={user} profile={profile} />}
        </Data>
      );
    case "driver/requests":
    case "driver/history":
      return (
        <Data
          user={user}
          path={path === "driver/history" ? "jobs" : "service-requests"}
          schema={z.array(job)}
        >
          {(records) => (
            <>
              <p className="notice">
                Use the mobile app to request assistance and manage an active
                job.
              </p>
              {records.length ? (
                <ul className="records">
                  {records.map((item) => (
                    <li key={item.id}>
                      <strong>
                        {item.serviceSnapshot?.name ?? "Automotive service"}
                      </strong>
                      {label(item.status)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="notice">No records to show.</p>
              )}
            </>
          )}
        </Data>
      );
    case "mechanic":
      return (
        <Data user={user} path="mechanics/me" schema={mechanic}>
          {(profile) => (
            <p className="notice">
              {profile.displayName} · {label(profile.verificationStatus)} ·{" "}
              {label(profile.availability)}
            </p>
          )}
        </Data>
      );
    case "mechanic/profile":
      return (
        <Data user={user} path="mechanics/me" schema={mechanic}>
          {(profile) => <ProfessionalProfile user={user} profile={profile} />}
        </Data>
      );
    case "mechanic/verification":
      return (
        <Data user={user} path="mechanics/me" schema={mechanic}>
          {(profile) => (
            <>
              <p className="notice">
                Status: {label(profile.verificationStatus)}
              </p>
              {profile.reason && <p>{profile.reason}</p>}
              <p className="notice">
                Use the mobile app to upload private evidence and submit your
                application.
              </p>
            </>
          )}
        </Data>
      );
    case "mechanic/onboarding":
      return (
        <Data user={user} path="mechanics/me" schema={mechanic}>
          {(profile) => (
            <Data
              user={user}
              path="mechanics/me/qualifications"
              schema={z.array(qualification)}
            >
              {(records) => (
                <Qualifications
                  user={user}
                  editable={profile.editable}
                  records={records}
                />
              )}
            </Data>
          )}
        </Data>
      );
    case "mechanic/services":
      return (
        <Data user={user} path="mechanics/me" schema={mechanic}>
          {(profile) => (
            <>
              <Data
                user={user}
                path="mechanics/me/services"
                schema={z.array(selection)}
              >
                {(selected) => (
                  <Data
                    user={user}
                    path="service-categories"
                    schema={z.array(category)}
                  >
                    {(categories) => (
                      <SelectionForm
                        user={user}
                        endpoint="mechanics/me/services"
                        title="Services"
                        editable={profile.editable}
                        options={categories
                          .filter((item) => item.active)
                          .map((item) => ({
                            ...item,
                            selected: selected.some(
                              (entry) => entry.categoryId === item.id,
                            ),
                          }))}
                      />
                    )}
                  </Data>
                )}
              </Data>
              <Data
                user={user}
                path="mechanics/me/areas"
                schema={z.array(area)}
              >
                {(areas) => (
                  <SelectionForm
                    user={user}
                    endpoint="mechanics/me/areas"
                    title="Operating areas"
                    editable={profile.editable}
                    options={areas.filter((item) => item.active)}
                  />
                )}
              </Data>
            </>
          )}
        </Data>
      );
    case "mechanic/availability":
      return (
        <Data
          user={user}
          path="mechanics/me/availability"
          schema={availability}
        >
          {(data) => <Availability user={user} data={data} />}
        </Data>
      );
    default:
      return null;
  }
}
