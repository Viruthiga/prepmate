# API services

Every call to the Express backend goes through `apiClient.js`. Set `VITE_API_BASE_URL`
(for example `http://localhost:5000/api`) and restart the app to switch from sample data to
the backend. The backend must allow this site's origin with CORS.

- The token from login or registration is sent as `Authorization: Bearer <token>`.
- Errors return `{ "message": "...", "code": "...", "fields": { "email": "..." } }` with a 4xx or 5xx status.
- A `401` on a request with a token signs the student out.
- The backend must check the user's role on every `/admin` endpoint. The app only hides the screens.

| Endpoint                                                                 | Returns or accepts                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `POST /auth/login`                                                       | `{ email, password }` → `{ token, user }`                                            |
| `POST /auth/register`                                                    | `{ fullName, email, password, college, degree, graduationYear }` → `{ token, user }` |
| `POST /auth/forgot-password`                                             | `{ email }` → `204`                                                                  |
| `GET /auth/me`                                                           | `user`                                                                               |
| `GET /dashboard`                                                         | `{ topicStats, testResults, dailyActivity, dailyChallenge }`                         |
| `GET /questions?category&difficulty&search&company`                      | questions without answers. Without `category`, only the four aptitude areas          |
| `GET /practice/attempts`                                                 | `{ [questionId]: attempt }`                                                          |
| `PUT /practice/attempts/:questionId`                                     | `{ selected, secondsTaken }` → `attempt`                                             |
| `DELETE /practice/attempts/:questionId`                                  | `204`                                                                                |
| `GET /companies`, `GET /companies/:id`                                   | company details                                                                      |
| `GET /tests`, `GET /tests/:id`                                           | tests with `questionCount`; one test also has `questions` without answers            |
| `POST /tests/:id/submissions`                                            | `{ answers, timeTakenSeconds }` → `result`                                           |
| `GET /results`, `GET /results/:id`                                       | graded results                                                                       |
| `GET /interview-questions?type&topic&search&company`                     | interview questions                                                                  |
| `GET /interview-questions/saved`                                         | array of question ids                                                                |
| `PUT` or `DELETE /interview-questions/saved/:id`                         | any JSON or `204`                                                                    |
| `GET /resume`, `PUT /resume`                                             | resume, or `null`                                                                    |
| `POST /contact`                                                          | `{ name, email, message }` → `204`                                                   |
| `GET /admin/summary`                                                     | `{ totalStudents, totalQuestions, totalTests, registrations }`                       |
| `GET /admin/users`, `PATCH` or `DELETE /admin/users/:id`                 | users                                                                                |
| `GET` or `POST /admin/questions`, `PUT` or `DELETE /admin/questions/:id` | questions with `answer` and `explanation`                                            |
| `GET` or `POST /admin/tests`, `PUT` or `DELETE /admin/tests/:id`         | tests with `questionIds`                                                             |

Shapes:

- `user`: `{ id, role: "student" | "admin", fullName, email, college, degree, graduationYear, status: "active" | "suspended" }`
- `attempt`: `{ selected, correct, correctIndex, explanation, secondsTaken }`
- `result`: `{ id, testId, title, submittedAt, timeTakenSeconds, total, attempted, correct, scorePercent, accuracyPercent, review }`
- `topicStats`: `[{ topic, category, solved, correct }]`
- `dailyActivity`: `[{ date: "2027-01-05", solved: 12 }]`, oldest first
- `dailyChallenge`: one question without its answer, or `null`

Question, company and test shapes match the examples in `src/data/sample`.
