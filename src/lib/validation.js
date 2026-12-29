import { z } from "zod";

const email = z.email("Enter a valid email address, such as name@example.com");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
  remember: z.boolean(),
});

export const forgotPasswordSchema = z.object({ email });

const thisYear = () => new Date().getFullYear();

export function graduationYears() {
  return Array.from({ length: 11 }, (_, index) => thisYear() - 4 + index);
}

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name"),
    email,
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Enter the password again"),
    college: z.string().trim().min(2, "Enter your college name"),
    degree: z.string().min(1, "Choose your degree"),
    graduationYear: z.string().min(1, "Choose your graduation year"),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "The two passwords do not match",
  });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email,
  message: z.string().trim().min(10, "Write at least 10 characters"),
});

export const questionSchema = z.object({
  text: z.string().trim().min(10, "Write the full question"),
  category: z.string().min(1, "Choose a category"),
  topic: z.string().trim().min(2, "Enter a topic"),
  difficulty: z.string().min(1, "Choose a difficulty"),
  options: z.array(z.object({ value: z.string().trim().min(1, "Fill in this option") })).length(4),
  answer: z.string().min(1, "Choose the correct option"),
  explanation: z.string().trim().min(10, "Explain the answer"),
});

export const testSchema = z.object({
  title: z.string().trim().min(3, "Enter a title"),
  category: z.string().min(1, "Choose a category"),
  difficulty: z.string().min(1, "Choose a difficulty"),
  durationMinutes: z
    .string()
    .regex(/^\d+$/, "Enter whole minutes")
    .refine((value) => Number(value) >= 1 && Number(value) <= 240, "Use 1 to 240 minutes"),
  description: z.string().trim().min(10, "Describe the test in a sentence"),
  questionIds: z.array(z.string()).min(1, "Choose at least one question"),
});

/** Returns { field: message } for the details a resume must have before download. */
export function validateResume(resume) {
  const { fullName, email: address, phone } = resume.personal;
  const errors = {};
  if (fullName.trim().length < 2) errors.fullName = "Enter your full name";
  if (!z.email().safeParse(address).success) errors.email = "Enter a valid email address";
  if (!/^\+?[\d\s-]{10,16}$/.test(phone.trim())) errors.phone = "Enter a valid phone number";
  return errors;
}
