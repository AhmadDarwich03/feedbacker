import apiSlice from "./apiSlice";

//För memberspage för att kunna ändra användarens uppgifter

export const adminUserlistApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Hämta alla användare
    getAllUsers: builder.query<any, void>({
      query: () => "/api/admin/all-users",
      providesTags: ["Admin"],
    }),

    // Uppdatera roll
    updateUserRole: builder.mutation<any, { UserId: number; NewRole: string }>({
      query: (data) => ({
        url: "/api/admin/update-role",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),

    // Uppdatera förnamn
    updateFirstName: builder.mutation<any, { UserId: number; NewFirstName: string }>({
      query: (data) => ({
        url: "/api/admin/update-first-name",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),

    // Uppdatera efternamn
    updateLastName: builder.mutation<any, { UserId: number; NewLastName: string }>({
      query: (data) => ({
        url: "/api/admin/update-last-name",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),

    // Uppdatera e-post
    updateEmail: builder.mutation<any, { UserId: number; NewEmail: string }>({
      query: (data) => ({
        url: "/api/admin/update-email",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),

    // Uppdatera lösenord
    updatePassword: builder.mutation<any, { UserId: number; NewPassword: string }>({
      query: (data) => ({
        url: "/api/admin/update-password",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),

    // Radera användare
    deleteUser: builder.mutation<any, number>({
      query: (userId) => ({
        url: `/api/admin/delete/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Admin"],
    }),

    // Registrera användare
    registerUser: builder.mutation<any, {
      FirstName: string;
      LastName: string;
      Email: string;
      Password: string;
      Role: string;
    }>({
      query: (data) => ({
        url: "/api/admin/register", //main eller admin?
        method: "PUT", // eller POST om du ändrat det
        body: data,
      }),
      invalidatesTags: ["Admin"],
    }),
  }),
});


export const {
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateFirstNameMutation,
  useUpdateLastNameMutation,
  useUpdateEmailMutation,
  useUpdatePasswordMutation,
  useDeleteUserMutation,
  useRegisterUserMutation,
} = adminUserlistApi;