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
        AnswerSurvey: builder.mutation<any, { SurveyId: number; Answers: { QuestionId: number; Answer: string; AnswerType: string }[]; Email?: string }>({
            query: (submission) => ({
                url: "/api/main/survey/submit-questions",
                method: "POST",
                body: submission,
            }),
        }),
    }),
});

export const {
    useForgotPassWordMutation,
    useResetPassWordMutation,
    useGetSurveyQuery,
    useAnswerSurveyMutation,
} = mainApi;
