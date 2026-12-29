import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.PORT, () => {
  console.log(`PrepMate API server listening on http://localhost:${env.PORT}/api/v1`);
  console.log(`Allowed frontend origins: ${env.allowedOrigins.join(", ")}`);
  console.log(`Gemini AI configured: ${env.GEMINI_API_KEY ? "yes" : "no (set GEMINI_API_KEY)"}`);
});
