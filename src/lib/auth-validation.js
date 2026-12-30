import { z } from "zod";

const hasControlCharacters = (value) => /[\u0000-\u001f\u007f]/u.test(value);

const email = z
  .string()
  .trim()
  .min(3)
  .max(254)
  .email()
  .refine((value) => !hasControlCharacters(value), "Invalid email address")
  .transform((value) => value.toLowerCase());

const password = z
  .string()
  .min(12)
  .max(128)
  .refine((value) => !hasControlCharacters(value), "Invalid password");

export const registrationSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .refine((value) => !hasControlCharacters(value), "Invalid name"),
    email,
    password,
  })
  .strict();

export const loginSchema = z
  .object({
    email,
    password: z
      .string()
      .min(1)
      .max(128)
      .refine((value) => !hasControlCharacters(value), "Invalid password"),
  })
  .strict();
