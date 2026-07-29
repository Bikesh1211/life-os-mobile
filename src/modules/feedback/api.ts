import { createApiClient, qs } from "@/core/api/client";

import type { FeedbackEntry, SubmitFeedbackInput } from "./types";

const request = createApiClient("feedback");

export const feedbackApi = {
  list: (limit = 50, offset = 0, signal?: AbortSignal) =>
    request<FeedbackEntry[]>(`/api/feedback${qs({ limit, offset })}`, { signal }),

  submit: (data: SubmitFeedbackInput) =>
    request<FeedbackEntry>("/api/feedback", { method: "POST", body: data }),
};
