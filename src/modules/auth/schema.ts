export type UpdateProfileInput = {
  name: string;
};

export function updateProfileSchema(value: unknown): UpdateProfileInput {
  if (typeof value !== "object" || value === null || !("name" in value)) {
    throw new Error("Enter a display name.");
  }

  const name = value.name;
  if (typeof name !== "string") {
    throw new Error("Display name must be text.");
  }

  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Enter a display name.");
  }
  if (trimmedName.length > 80) {
    throw new Error("Display name must be 80 characters or fewer.");
  }

  return { name: trimmedName };
}
