import { request } from "./apiClient";
import { isBackendConnected } from "./config";
import { sampleApi } from "./sample/sampleApi";

export const companyService = {
  getCompanies: () => (isBackendConnected ? request("/companies") : sampleApi.getCompanies()),

  getCompany: (companyId) =>
    isBackendConnected
      ? request(`/companies/${encodeURIComponent(companyId)}`)
      : sampleApi.getCompany(companyId),
};
