// React Query hooks over the services folder. Screens use these instead of calling services.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminService } from "@/services/adminService";
import { companyService } from "@/services/companyService";
import { dashboardService } from "@/services/dashboardService";
import { interviewService } from "@/services/interviewService";
import { profileService } from "@/services/profileService";
import { questionService } from "@/services/questionService";
import { resumeService } from "@/services/resumeService";
import { testService } from "@/services/testService";

/** Loads in the browser only: the session and saved progress live there. */
function useApiQuery(queryKey, queryFn, options) {
  return useQuery({
    queryKey,
    queryFn,
    staleTime: 60_000,
    retry: (count, error) => count < 1 && error.code === "NETWORK",
    ...options,
  });
}

function useApiMutation(mutationFn, invalidates, options = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onError: (error) => toast.error(error.message),
    ...options,
    onSuccess: async (...args) => {
      await Promise.all(invalidates.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      return options.onSuccess?.(...args);
    },
  });
}

// Practice
export const useQuestions = (filters) =>
  useApiQuery(["questions", filters], () => questionService.getQuestions(filters), {
    placeholderData: keepPreviousData,
  });
export const useAttempts = () => useApiQuery(["attempts"], questionService.getAttempts);
export const useSubmitAttempt = () =>
  useApiMutation(
    ({ questionId, ...attempt }) => questionService.submitAttempt(questionId, attempt),
    [["attempts"], ["dashboard"]],
  );
export const useClearAttempt = () =>
  useApiMutation(questionService.clearAttempt, [["attempts"], ["dashboard"]]);
export const useBookmarks = () => useApiQuery(["bookmarks"], questionService.getBookmarks);
export const useSetBookmarked = () =>
  useApiMutation(({ id, saved }) => questionService.setBookmarked(id, saved), [["bookmarks"]]);

// Companies
export const useCompanies = () => useApiQuery(["companies"], companyService.getCompanies);
export const useCompany = (id) =>
  useApiQuery(["companies", id], () => companyService.getCompany(id));

// Mock tests
export const useTests = () => useApiQuery(["tests"], testService.getTests);
export const useTest = (id) => useApiQuery(["tests", id], () => testService.getTest(id));
export const useTestResults = () => useApiQuery(["results"], testService.getResults);
export const useTestResult = (id) => useApiQuery(["results", id], () => testService.getResult(id));
export const useSubmitTest = () =>
  useApiMutation(
    ({ testId, ...submission }) => testService.submitTest(testId, submission),
    [["results"], ["dashboard"]],
  );

// Interview preparation
export const useInterviewQuestions = (filters) =>
  useApiQuery(["interview", filters], () => interviewService.getQuestions(filters), {
    placeholderData: keepPreviousData,
  });
export const useSavedQuestions = () => useApiQuery(["saved-questions"], interviewService.getSaved);
export const useSetQuestionSaved = () =>
  useApiMutation(({ id, saved }) => interviewService.setSaved(id, saved), [["saved-questions"]]);

// Resume
export const useResume = () =>
  useApiQuery(["resume"], resumeService.getResume, { staleTime: Infinity });
export const useResumes = () => useApiQuery(["resumes"], resumeService.listResumes);

// Profile
export const useUpdateProfile = () =>
  useApiMutation(profileService.updateProfile, [["dashboard"]], {
    onSuccess: () => toast.success("Profile updated"),
  });

// Dashboard and admin (a real login is required)
export const useDashboard = () => useApiQuery(["dashboard"], dashboardService.getDashboard);
export const useAdminSummary = () => useApiQuery(["admin", "summary"], adminService.getSummary);
export const useAdminUsers = () => useApiQuery(["admin", "users"], adminService.getUsers);
export const useAdminQuestions = () =>
  useApiQuery(["admin", "questions"], adminService.getQuestions);
export const useAdminTests = () => useApiQuery(["admin", "tests"], adminService.getTests);

/** action is one of the write functions in adminService. */
export function useAdminAction(action, successMessage) {
  return useApiMutation(action, [["admin"], ["questions"], ["tests"]], {
    onSuccess: () => toast.success(successMessage),
  });
}
