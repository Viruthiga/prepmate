import test from "node:test";
import assert from "node:assert/strict";

// Provide safe test env values before importing app.js so env validation passes in CI/local tests.
process.env.NODE_ENV = "test";
process.env.SUPABASE_URL = process.env.SUPABASE_URL || "https://example.supabase.co";
process.env.SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "test-publishable-key";
process.env.SUPABASE_SECRET_KEY = process.env.SUPABASE_SECRET_KEY || "test-secret-key";
process.env.CLIENT_URL = "http://localhost:5173";

const { default: app } = await import("../src/app.js");

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("GET /health returns 200 and helmet security headers", async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
  assert.equal(body.service, "prepmate-backend");
  assert.ok(res.headers.get("x-content-type-options"));
});

test("Protected endpoints reject unauthenticated requests with 401", async () => {
  const protectedRoutes = [
    ["GET", "/api/v1/auth/me"],
    ["GET", "/api/v1/profile"],
    ["GET", "/api/v1/profiles/me"],
    ["GET", "/api/v1/resumes"],
    ["GET", "/api/v1/dashboard"],
    ["GET", "/api/v1/analytics/dashboard"],
    ["GET", "/api/v1/analytics/weak-topics"],
    ["POST", "/api/v1/ai/aptitude-help"],
    ["POST", "/api/v1/ai/study-plan"],
    ["GET", "/api/v1/admin/summary"],
    ["GET", "/api/v1/admin/dashboard"],
    ["POST", "/api/v1/tests/tcs-nqt/attempts"],
  ];

  for (const [method, path] of protectedRoutes) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      ...(method === "POST" ? { body: JSON.stringify({}) } : {}),
    });
    assert.equal(res.status, 401, `Expected 401 for ${method} ${path}, got ${res.status}`);
  }
});

test("Validation middleware rejects invalid auth and contact payloads with 400", async () => {
  const badRegister = await fetch(`${baseUrl}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "not-an-email", password: "123" }),
  });
  assert.equal(badRegister.status, 400);
  const regBody = await badRegister.json();
  assert.equal(regBody.code, "VALIDATION_ERROR");

  const badContact = await fetch(`${baseUrl}/api/v1/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "A", email: "bad", message: "hi" }),
  });
  assert.equal(badContact.status, 400);
});

test("Unknown API routes return 404 JSON error", async () => {
  const res = await fetch(`${baseUrl}/api/v1/does-not-exist`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.code, "NOT_FOUND");
});
