import {
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateFirstNameMutation,
  useUpdateLastNameMutation,
  useUpdateEmailMutation,
  useUpdatePasswordMutation,
  useDeleteUserMutation,
  useRegisterUserMutation,
} from "../../store/api/adminUserlistApiSlice";

import { useState } from "react"; //Hantera lokala tillstånd i komponenten.

interface Member { //Member interface. Detta definierar strukturen för en användare.
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  avatar?: string;
}

const MembersPage = () => {
  const { data: members, error, isLoading } = useGetAllUsersQuery();

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateFirstName] = useUpdateFirstNameMutation();
  const [updateLastName] = useUpdateLastNameMutation();
  const [updateEmail] = useUpdateEmailMutation();
  const [updatePassword] = useUpdatePasswordMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [registerUser] = useRegisterUserMutation();

  const [newUser, setNewUser] = useState({ //newUser = Håller information om en ny användare som ska registreras.
    FirstName: "",
    LastName: "",
    Email: "",
    Password: "",
    Role: "operator",
  });

  const [editUserId, setEditUserId] = useState<string | null>(null); //editUserId = Håller id för användaren som redigeras.
  const [editedUser, setEditedUser] = useState<Partial<Member>>({}); //editedUser = Håller information om användaren som redigeras.
  const [newPassword, setNewPassword] = useState<string>(""); //newPassword = Håller det nya lösenordet för användaren som redigeras.

  const [showRegisterForm, setShowRegisterForm] = useState(false);  //Styr olika formulär som visas.
  const [showDeletedUsers, setShowDeletedUsers] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);

  const handleChange = (mutationFn: (payload: any) => void, payload: any) => {
    mutationFn(payload); //anropar mutationFn med payload.
  };

  const handleRegister = (e: React.FormEvent) => { // hantera registeringen av en ny användare.
    e.preventDefault();
    registerUser(newUser);
    setNewUser({ FirstName: "", LastName: "", Email: "", Password: "", Role: "operator" });
  };

  const openEditForm = (member: Member) => {
    setEditUserId(member.id);
    setEditedUser({ ...member });
  };

  const saveEdits = () => {
    if (!editUserId) return;

    if (editedUser.firstname)
      updateFirstName({ UserId: editUserId, NewFirstName: editedUser.firstname });
    if (editedUser.lastname)
      updateLastName({ UserId: editUserId, NewLastName: editedUser.lastname });
    if (editedUser.email)
      updateEmail({ UserId: editUserId, NewEmail: editedUser.email });
    if (editedUser.role)
      updateUserRole({ UserId: editUserId, NewRole: editedUser.role });
    if (newPassword)
      updatePassword({ UserId: editUserId, NewPassword: newPassword });

    setEditUserId(null);
    setEditedUser({});
    setNewPassword("");
  };

  if (isLoading) return <p>Loading users...</p>;
  if (error) return <p>Error loading users.</p>;

  console.log("Members data:", members);
  console.log("Error:", error);


  return (
    <div className="max-w-6xl mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4">Manage Members</h1>

      {/* Top Action Buttons */}
      <div className="flex justify-end space-x-2 mb-4">
        <button onClick={() => setShowRegisterForm(!showRegisterForm)} className="bg-red-700 text-white px-4 py-2 rounded">
          Skapa användare
        </button>
        <button onClick={() => setShowDeletedUsers(!showDeletedUsers)} className="bg-red-700 text-white px-4 py-2 rounded">
          Visa borttagna
        </button>
        <button onClick={() => setShowEmailForm(!showEmailForm)} className="bg-red-700 text-white px-4 py-2 rounded">
          Skicka e-post
        </button>
      </div>

      {/* Conditional Registration Form */}
      {showRegisterForm && (
        <form onSubmit={handleRegister} className="bg-white p-4 rounded shadow mb-8 space-y-2">
          <h2 className="text-lg font-semibold mb-2">Register New User</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <input type="text" placeholder="First Name" value={newUser.FirstName} onChange={(e) => setNewUser({ ...newUser, FirstName: e.target.value })} className="border p-2 rounded" required />
            <input type="text" placeholder="Last Name" value={newUser.LastName} onChange={(e) => setNewUser({ ...newUser, LastName: e.target.value })} className="border p-2 rounded" required />
            <input type="email" placeholder="Email" value={newUser.Email} onChange={(e) => setNewUser({ ...newUser, Email: e.target.value })} className="border p-2 rounded" required />
            <input type="password" placeholder="Password" value={newUser.Password} onChange={(e) => setNewUser({ ...newUser, Password: e.target.value })} className="border p-2 rounded" required />
            <select value={newUser.Role} onChange={(e) => setNewUser({ ...newUser, Role: e.target.value })} className="border p-2 rounded">
              <option value="admin">Admin</option>
              <option value="operator">Operator</option>
            </select>
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded mt-2">Register</button>
        </form>
      )}

      {/* User List */}
      <div className="bg-white shadow-md rounded-lg p-4">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Avatar</th>
              <th className="p-2">Namn</th>
              <th className="p-2">E-post</th>
              <th className="p-2">Roll</th>
              <th className="p-2">Åtgärder</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member: Member) => (
              <tr key={member.id} className="border-b hover:bg-gray-50">
                <td className="p-2">
                  <img
                    src={member.avatar || `https://api.dicebear.com/6.x/thumbs/svg?seed=${member.firstname}`}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full"
                  />
                </td>
                <td className="p-2 cursor-pointer" onClick={() => openEditForm(member)}>{member.firstname} {member.lastname}</td>
                <td className="p-2 cursor-pointer" onClick={() => openEditForm(member)}>{member.email}</td>
                <td className="p-2 cursor-pointer" onClick={() => openEditForm(member)}>{member.role}</td>
                <td className="p-2">
                  <button className="text-blue-600" onClick={() => openEditForm(member)}>Redigera</button>
                  <button className="text-red-600 ml-2" onClick={() => deleteUser(member.id)}>Ta bort</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Edit Form */}
        {editUserId && (
          <div className="mt-6 bg-gray-50 p-4 rounded shadow-inner space-y-2">
            <input
              className="border p-2 rounded w-full"
              placeholder="Förnamn"
              value={editedUser.firstname || ""}
              onChange={(e) => setEditedUser({ ...editedUser, firstname: e.target.value })}
            />
            <input
              className="border p-2 rounded w-full"
              placeholder="Efternamn"
              value={editedUser.lastname || ""}
              onChange={(e) => setEditedUser({ ...editedUser, lastname: e.target.value })}
            />
            <input
              className="border p-2 rounded w-full"
              placeholder="E-post"
              value={editedUser.email || ""}
              onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
            />
            <select
              className="border p-2 rounded w-full"
              value={editedUser.role || "operator"}
              onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value })}
            >
              <option value="admin">Admin</option>
              <option value="operator">Operator</option>
            </select>
            <input
              type="password"
              className="border p-2 rounded w-full"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <div className="flex justify-between">
              <button onClick={saveEdits} className="bg-green-600 text-white px-4 py-1 rounded">Spara</button>
              <button onClick={() => setEditUserId(null)} className="bg-gray-400 text-white px-4 py-1 rounded">Avbryt</button>
            </div>
          </div>
        )}
      </div>

      {/* Future: Email Form and Deleted Users List */}
      {showEmailForm && (
        <div className="mt-6 bg-white p-4 shadow rounded">
          <h2 className="font-semibold mb-2">Skicka e-post</h2>
          <p className="text-sm text-gray-600">(Här kan ett formulär för e-post läggas in.)</p>
        </div>
      )}

      {showDeletedUsers && (
        <div className="mt-6 bg-white p-4 shadow rounded">
          <h2 className="font-semibold mb-2">Borttagna användare</h2>
          <p className="text-sm text-gray-600">(Här kan lista med borttagna användare visas.)</p>
        </div>
      )}
    </div>
  );
};

export default MembersPage;
