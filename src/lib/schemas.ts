import { z } from "zod";

// Rules mirror the backend Joi schemas so users see the same constraints before a round trip.

export const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim(),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
    email: z.email("Enter a valid email address").trim(),
    // Clerk's password policy on this instance requires 15+ characters.
    password: z
      .string()
      .min(15, "Password must be at least 15 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string(),
    role: z.enum(["COMPANY", "CANDIDATE"]),
    companyName: z.string().trim().max(120).optional(),
    headline: z.string().trim().max(160).optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })
  .refine((d) => d.role !== "COMPANY" || (d.companyName?.length ?? 0) >= 2, {
    path: ["companyName"],
    message: "Company name must be at least 2 characters",
  });
export type RegisterInput = z.infer<typeof registerSchema>;

/** One-time role choice after a first Google sign-in. */
export const onboardSchema = z
  .object({
    role: z.enum(["COMPANY", "CANDIDATE"]),
    companyName: z.string().trim().max(120).optional(),
    headline: z.string().trim().max(160).optional(),
  })
  .refine((d) => d.role !== "COMPANY" || (d.companyName?.length ?? 0) >= 2, {
    path: ["companyName"],
    message: "Company name must be at least 2 characters",
  });
export type OnboardInput = z.infer<typeof onboardSchema>;

const optionalUrl = z.union([z.literal(""), z.url("Enter a full URL, e.g. https://example.com")]);

export const nameSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
});

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(2, "Company name must be at least 2 characters").max(120),
  website: optionalUrl,
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
});
export type CompanyProfileInput = z.infer<typeof companyProfileSchema>;

export const candidateProfileSchema = z.object({
  headline: z.string().trim().max(160, "Keep it under 160 characters"),
  skills: z
    .string()
    .refine(
      (s) => s.split(",").filter((x) => x.trim()).length <= 30,
      "At most 30 skills",
    )
    .refine(
      (s) => s.split(",").every((x) => x.trim().length <= 40),
      "Each skill must be 40 characters or fewer",
    ),
  github: optionalUrl,
});
export type CandidateProfileInput = z.infer<typeof candidateProfileSchema>;

export const problemSchema = z
  .object({
    type: z.enum(["MCQ", "WRITTEN", "CODING"]),
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
    body: z.string().trim().min(5, "Describe the problem (5+ characters)").max(10000),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    tags: z.string().refine(
      (s) => s.split(",").filter((t) => t.trim()).length <= 10,
      "At most 10 tags",
    ),
    points: z.number({ error: "Points must be a number" }).int().min(1).max(100),
    options: z.array(z.object({ text: z.string().trim().max(500) })),
    correct: z.array(z.number()),
    testCases: z.array(
      z.object({
        input: z.string().max(2000),
        expectedOutput: z.string().max(2000),
        hidden: z.boolean(),
      }),
    ),
  })
  .superRefine((d, ctx) => {
    if (d.type === "MCQ") {
      const filled = d.options.filter((o) => o.text.length > 0);
      if (filled.length < 2 || filled.length !== d.options.length)
        ctx.addIssue({ code: "custom", path: ["options"], message: "Provide 2–8 non-empty options" });
      if (d.correct.length === 0)
        ctx.addIssue({ code: "custom", path: ["correct"], message: "Mark at least one correct option" });
    }
    if (d.type === "CODING" && d.testCases.length === 0)
      ctx.addIssue({ code: "custom", path: ["testCases"], message: "Add at least one test case" });
  });
export type ProblemInput = z.infer<typeof problemSchema>;

export const assessmentDetailsSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().trim().max(5000),
});

export const assessmentRulesSchema = z
  .object({
    durationMins: z.number({ error: "Required" }).int().min(5, "At least 5 minutes").max(480, "At most 8 hours"),
    passMarks: z.number({ error: "Required" }).int().min(0),
    candidateSlots: z.number({ error: "Required" }).int().min(1).max(1000),
    maxAttempts: z.number({ error: "Required" }).int().min(1).max(3),
    startsAt: z.string(),
    endsAt: z.string(),
  })
  .refine((d) => !d.startsAt || !d.endsAt || new Date(d.endsAt) > new Date(d.startsAt), {
    path: ["endsAt"],
    message: "End time must be after the start time",
  });

export const assessmentSchema = z.object({
  ...assessmentDetailsSchema.shape,
  ...assessmentRulesSchema.shape,
  problemIds: z.array(z.string()).min(1, "Pick at least one problem").max(50),
});
export type AssessmentInput = z.infer<typeof assessmentSchema>;

export const inviteSchema = z.object({
  emails: z
    .string()
    .min(1, "Enter at least one email")
    .refine((s) => {
      const list = s.split(/[\s,;]+/).filter(Boolean);
      return list.length >= 1 && list.length <= 100;
    }, "Enter between 1 and 100 emails")
    .refine(
      (s) => s.split(/[\s,;]+/).filter(Boolean).every((e) => z.email().safeParse(e).success),
      "One or more emails are invalid",
    ),
});

export const acceptInviteSchema = z.object({
  token: z
    .string()
    .trim()
    .regex(/^[a-f0-9]{64}$/i, "Invitation tokens are 64 hexadecimal characters"),
});

export const evaluateSchema = (max: number) =>
  z.object({
    score: z
      .number({ error: "Enter a score" })
      .int("Whole numbers only")
      .min(0, "Score cannot be negative")
      .max(max, `Maximum is ${max}`),
    feedback: z.string().trim().max(2000),
  });

export const moderateSchema = z.object({
  action: z.enum(["TAKEDOWN", "REMOVE"]),
  note: z.string().trim().min(3, "Explain the decision (3+ characters)").max(500),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Tell us your name"),
  email: z.email("Enter a valid email address"),
  topic: z.enum(["sales", "support", "partnership"]),
  message: z.string().trim().min(20, "Please write at least 20 characters").max(2000),
});

export const splitList = (s: string) =>
  s
    .split(/[\s,;]+/)
    .map((x) => x.trim())
    .filter(Boolean);
