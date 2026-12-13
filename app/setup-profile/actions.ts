import { profileSchema, type ProfileFormValues } from "./schema";

export type OnboardingActionResult =
  | { success: true }
  | {
      success: false;
      error: string;
      fieldErrors?: Partial<Record<keyof ProfileFormValues, string>>;
    };

export async function completeOnboardingAction(
  input: ProfileFormValues,
): Promise<OnboardingActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (parsed.success) return { success: true };

  const fieldErrors: Partial<Record<keyof ProfileFormValues, string>> = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && key in fieldErrors === false) {
      fieldErrors[key as keyof ProfileFormValues] = issue.message;
    }
  }
  return {
    success: false,
    error: "Please correct the highlighted fields and try again.",
    fieldErrors,
  };
}
