import type {
  AssessmentResponse,
  AssessmentResult,
  AssessmentSubmission,
  DashboardResponse,
  HealthResponse,
  PracticeResult,
} from "@/types/api";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:5192"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(API_BASE_URL + path, {
      ...init,
      headers: { Accept: "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "The QA Mentor API could not be reached. Check that the approved backend is available.",
      0,
    );
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      typeof payload === "object" &&
      payload !== null &&
      "detail" in payload &&
      typeof payload.detail === "string"
        ? payload.detail
        : "The request could not be completed.";
    throw new ApiError(detail, response.status);
  }
  return payload as T;
}

export const learnerApi = {
  health: () => request<HealthResponse>("/health"),
  dashboard: () => request<DashboardResponse>("/api/dashboard"),
  assessment: (topicId: string) =>
    request<AssessmentResponse>(
      "/api/topics/" + encodeURIComponent(topicId) + "/assessment",
    ),
  submitAssessment: (topicId: string, body: AssessmentSubmission) =>
    request<AssessmentResult>(
      "/api/topics/" + encodeURIComponent(topicId) + "/assessment",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    ),
  practiceCoach: (exerciseId: string) =>
    request<{
      stage: string;
      message: string;
      focus: string[];
      next_challenge: string;
      last_score?: number;
    }>("/api/practice/" + encodeURIComponent(exerciseId) + "/coach"),
  checkPractice: (body: {
    exercise_id: string;
    topic_id: string | null;
    response: string;
  }) =>
    request<PracticeResult>("/api/practice/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
};

export const learnerApiBaseUrl = API_BASE_URL;
