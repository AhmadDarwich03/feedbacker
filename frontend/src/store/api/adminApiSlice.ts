import apiSlice from "./apiSlice";
import Cookies from "js-cookie";
const token = Cookies.get("token");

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
        getAllSurveys: builder.query<any, { userId: number }>({
            query: ({ userId }) => ({
                url: "/api/admin/all-surveys",
                method: "GET",
                headers: { Authorization: token, userId: userId.toString() },
            }),
            providesTags: ["Admin"],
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
