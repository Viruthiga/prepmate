import { registerSchema } from "@/lib/validation";

const valid = {
  fullName: "Ananya Rao",
  email: "ananya@example.com",
  password: "placement1",
  confirmPassword: "placement1",
  college: "Sample Institute",
  degree: "B.Tech",
  graduationYear: "2027",
};

it("accepts complete registration details and rejects passwords that do not match", () => {
  expect(registerSchema.safeParse(valid).success).toBe(true);
  const result = registerSchema.safeParse({ ...valid, confirmPassword: "different1" });
  expect(result.error.issues.map((issue) => issue.path[0])).toEqual(["confirmPassword"]);
});
