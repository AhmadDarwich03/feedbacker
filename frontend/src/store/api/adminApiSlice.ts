import apiSlice from "./apiSlice";

export const mainApi = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getUsers: builder.query<any, void>({
            query: () => ({
                url: "https://jsonplaceholder.typicode.com/posts",
                method: "GET",
            }),
            providesTags: ["User"],
            keepUnusedDataFor: 0,
        }),
        getAllSurveys: builder.query<any, void>({
            query: () => ({
                url: "/api/admin/all-surveys",
                method: "GET",
            }),
            providesTags: ["Admin"],
            keepUnusedDataFor: 0,
        }),
        // createUser: builder.mutation<any, any>({
        //   query: (info) => ({
        //     url: "/api/users",
        //     method: "POST",
        //     body: info,
        //   }),
        //   invalidatesTags: ["User"],
        // }),
    }),
});

export const {
    useGetUsersQuery,
    useGetAllSurveysQuery,
    // useCreateUserMutation,
} = mainApi;
