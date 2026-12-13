import { z } from "zod";

/**
 * Shared between the client form (react-hook-form) and the server action.
 * Keep this file free of "use client" / "use server" so both can import it.
 */

export const CUISINE_OPTIONS = [
  "Fast Food",
  "Fine Dining",
  "Cafe",
  "Food Court",
  "Other",
] as const;

export const profileSchema = z.object({
  restaurantName: z
    .string()
    .trim()
    .min(2, "Restaurant name must be at least 2 characters")
    .max(80, "Restaurant name must be 80 characters or fewer"),
  phone: z
    .string()
    .trim()
    .min(1, "Contact phone number is required")
    .refine(
      (value) => /^\+?[\d\s\-().]+$/.test(value),
      "Enter a valid phone number, e.g. +92 300 1234567",
    )
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return digits >= 10 && digits <= 15;
    }, "Phone number must contain between 10 and 15 digits"),
  address: z
    .string()
    .trim()
    .min(10, "Please enter the full address (at least 10 characters)")
    .max(250, "Address must be 250 characters or fewer"),
  cuisineType: z
    .string()
    .min(1, "Please select a cuisine type")
    .refine(
      (value) => (CUISINE_OPTIONS as readonly string[]).includes(value),
      "Please select a valid cuisine type",
    ),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
