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
        AnswerSurvey: builder.mutation<any, { QuestionId: number; SurveyId: number; Answer: string; AnswerType: string}>({
            query: ({ QuestionId, SurveyId, Answer, AnswerType }) => ({
                url: "/api/main/survey/answer-question",
                method: "POST",
                body: { QuestionId, SurveyId, Answer, AnswerType },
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
