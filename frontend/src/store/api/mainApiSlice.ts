import apiSlice from "./apiSlice";

export const mainApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        ForgotPassWord: builder.mutation<any, {email: string;}>({
            query: (userData) => ({
              url: "/api/main/forgot-password",
              method: "POST",
              body: userData,
            }),
          }),
        ResetPassWord: builder.mutation<any, { NewPassword: string; token: string }>({
            query: ({ NewPassword, token }) => ({
            url: `/api/main/reset-password?token=${token}`,
            method: "POST",
            body: { NewPassword },
            }),
        }),
        GetSurvey: builder.query<any, { SurveyId: number }>({
            query: ({ SurveyId }) => ({
                url: `/api/main/survey/get-survey/?SurveyId=${SurveyId}`,
                method: "GET",
            }),
        }),
        AnswerSurvey: builder.mutation<any, { anonId: string; SurveyId: number; Answers: { QuestionId: number; Answer: string; AnswerType: string }[]; Email?: string }>({
            query: (submission) => ({
                url: "/api/main/survey/submit-questions",
                method: "POST",
                body: submission,
            }),
        }),
        getSurveyQuestions: builder.query<any, { SurveyId: number }>({
            query: ({ SurveyId }) => ({
                url: `/api/main/survey/get-survey-questions?surveyId=${SurveyId}`,
                method: "GET",
            }),
            providesTags: ["Question"],
        }),
        checkAnswers: builder.query<any, { anonId: string }>({
            query: ({ anonId }) => ({
                url: `/api/main/survey/check-answers?anonId=${anonId}`,
                method: "GET",
            }),
            providesTags: ["Question"],
        }),
        CopySurvey: builder.mutation<any, { SurveyId: number }>({
            query: ({ SurveyId }) => ({
                url: `/api/main/survey/${SurveyId}/duplicate`,
                method: "POST",
            }),
        }),
        saveAnswersAsExcel: builder.mutation<Blob, { SurveyId: number }>({
            query: ({ SurveyId }) => ({
              url: `/api/main/survey/save-answers?SurveyId=${SurveyId}`,
              method: "GET",
              responseHandler: (response) => response.blob(),
              responseType: 'blob',
            }),
          }),
          
    }),
});

export const {
    useForgotPassWordMutation,
    useResetPassWordMutation,
    useGetSurveyQuery,
    useAnswerSurveyMutation,
    useGetSurveyQuestionsQuery,
    useCheckAnswersQuery,
    useCopySurveyMutation,
    useSaveAnswersAsExcelMutation,
} = mainApi;
