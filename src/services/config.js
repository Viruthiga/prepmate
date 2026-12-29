// Set VITE_API_BASE_URL (for example http://localhost:5000/api) to connect the Express backend.
// While it is empty, public practice screens read the sample data in src/data/sample.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export const isBackendConnected = API_BASE_URL !== "";
