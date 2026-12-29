import { authService } from "@/services/authService";
import { sessionStore } from "@/services/sessionStore";

it("never signs anyone in while no backend is connected", async () => {
  await expect(
    authService.login({ email: "a@example.com", password: "anything1" }),
  ).rejects.toMatchObject({
    code: "BACKEND_NOT_CONNECTED",
  });
  expect(sessionStore.get()).toBeNull();
});
