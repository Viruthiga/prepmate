import { createPersistentStore } from "../persistentStore";

/** Practice progress of a visitor while no backend is connected. It never leaves this browser. */
export const sampleProgress = createPersistentStore("prepmate.sample-progress.v1", {
  attempts: {},
  savedQuestions: [],
  testResults: [],
  resume: null,
});
