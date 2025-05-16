import {
  useGetAllUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateFirstNameMutation,
  useUpdateLastNameMutation,
  useUpdateEmailMutation,
  useUpdatePasswordMutation,
  useDeleteUserMutation,
  useCreateUserMutation,
} from "../../store/api/adminUserlistApiSlice";
import Header from "../../components/header";
import { IoPencilOutline, IoTrashOutline, IoWarningOutline } from "react-icons/io5";
import { useState } from "react";
import {toast} from "react-toastify";
interface Member {
  id: number; 
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}


const MembersPage = () => {
  const { data: members, error, isLoading} = useGetAllUsersQuery();

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateFirstName] = useUpdateFirstNameMutation();
  const [updateLastName] = useUpdateLastNameMutation();
  const [updateEmail] = useUpdateEmailMutation();
  const [updatePassword] = useUpdatePasswordMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [createUser] = useCreateUserMutation();

  const [newUser, setNewUser] = useState({
    FirstName: "",
    LastName: "",
    Email: "",
    Password: "",
    Role: "operator",
  });

  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [editedUser, setEditedUser] = useState<Partial<Member>>({});
  const [newPassword, setNewPassword] = useState<string>("");

  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<Member | null>(null);

  const openDeleteModal = (member: Member) => {
    setUserToDelete(member);
    setShowDeleteModal(true);
  };

  const confirmDeleteUser = () => {
    if (userToDelete) {
      deleteUser(userToDelete.id);
      setUserToDelete(null);
      setShowDeleteModal(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {

    e.preventDefault();
    try {
      await createUser(newUser).unwrap();
      toast.success("Användare skapad!");
      setNewUser({ FirstName: "", LastName: "", Email: "", Password: "", Role: "" });
      setShowRegisterForm(false);
    } catch (err: any) {
        toast.error("Något gick fel vid registreringen.");
    }
  };
  

  const [showEditModal, setShowEditModal] = useState(false);

  const openEditForm = (member: Member) => {
    setEditUserId(member.id);
    setEditedUser({ ...member });
    setShowEditModal(true);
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

  if (isLoading) return <p>Laddar användare...</p>;
  if (error) return <p>Ett fel har uppstått.</p>;


  return (
    <>
    <Header />
    <div className="max-w-6xl mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4 text-center">Användare</h1>

      <div className="flex justify-end space-x-2 mb-4">
        <button onClick={() => setShowRegisterForm(!showRegisterForm)} className="bg-red-700 text-white px-4 py-2 rounded hover:bg-red-900">
          Skapa ny användare
        </button>
      </div>

    {showEditModal && (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center"> 
      <div className="bg-white p-6 rounded shadow-lg w-full max-w-xl">
        <h2 className="text-lg font-semibold mb-4">Redigera användare</h2>
        <input
          className="border p-2 rounded w-full mb-2"
          placeholder="Förnamn"
          value={editedUser.firstname || ""}
          onChange={(e) => setEditedUser({ ...editedUser, firstname: e.target.value })}
        />
        <input
          className="border p-2 rounded w-full mb-2"
          placeholder="Efternamn"
          value={editedUser.lastname || ""}
          onChange={(e) => setEditedUser({ ...editedUser, lastname: e.target.value })}
        />
        <input
          className="border p-2 rounded w-full mb-2"
          placeholder="E-post"
          value={editedUser.email || ""}
          onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
        />
        <select
          className="border p-2 rounded w-full mb-2"
          value={editedUser.role || "operator"}
          onChange={(e) => setEditedUser({ ...editedUser, role: e.target.value })}
        >
          <option value="admin">Admin</option>
          <option value="operator">Operator</option>
        </select>
        <input
          type="password"
          className="border p-2 rounded w-full mb-2"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <div className="flex justify-end space-x-4">
          <button
            onClick={() => {
              saveEdits();
              setShowEditModal(false);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Spara
          </button>
          <button onClick={() => setShowEditModal(false)}
            className="bg-red-600 text-white px-4 py-2 rounded">
            Avbryt
          </button>
        </div>
      </div>
    </div>
  )}
  {showRegisterForm && (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
      <div className="bg-white p-6 rounded shadow-lg w-full max-w-5xl h-auto">
        <h2 className="text-lg font-semibold mb-4">Skapa ny användare</h2>
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <input
              type="text"
              placeholder="Förnamn"
              value={newUser.FirstName}
              onChange={(e) => setNewUser({ ...newUser, FirstName: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <input
              type="text"
              placeholder="Efternamn"
              value={newUser.LastName}
              onChange={(e) => setNewUser({ ...newUser, LastName: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <input
              type="email"
              placeholder="E-post"
              value={newUser.Email}
              onChange={(e) => setNewUser({ ...newUser, Email: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <input
              type="password"
              placeholder="Lösenord"
              value={newUser.Password}
              onChange={(e) => setNewUser({ ...newUser, Password: e.target.value })}
              className="border p-2 rounded"
              required
            />
            <select
              value={newUser.Role}
              onChange={(e) => setNewUser({ ...newUser, Role: e.target.value })}
              className="border p-2 rounded"
            >
              <option value="admin">Admin</option>
              <option value="operator">Operator</option>
            </select>
          </div>
          <div className="flex justify-end space-x-4">
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Skapa
            </button>
            <button
              type="button"
              onClick={() => setShowRegisterForm(false)}
              className="bg-red-600 text-white px-4 py-2 rounded"
            >
              Avbryt
            </button>
          </div>
        </form>
      </div>
    </div>
  )}

    <div className="bg-white shadow-md rounded-lg p-4">
      <table className="w-full text-left">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2">Namn</th>
            <th className="p-2">E-post</th>
            <th className="p-2">Roll</th>
            <th className="p-2">Åtgärder</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member: Member) => (
            <tr key={member.id} className="border-b hover:bg-gray-50">
              <td className="p-2">{member.firstname} {member.lastname}</td>
              <td className="p-2">{member.email}</td>
              <td className="p-2">{member.role}</td>
              <td className="p-2 flex space-x-2">
              <button onClick={() => openEditForm(member)} className="text-blue-600 hover:text-blue-800 mr-2" title="Redigera användare">
                  <IoPencilOutline size={20} />
                </button>
                <button onClick={() => openDeleteModal(member)} className="text-red-600 hover:text-red-800 ml-4" title="Ta bort användare">
                  <IoTrashOutline size={20} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/70 flex justify-center items-center">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
          <IoWarningOutline size={72} className="text-red-600 mb-4 mx-auto" />
            <p>Är du säker på att du vill ta bort användaren <strong>{userToDelete?.firstname} {userToDelete?.lastname}</strong>?</p>
            <div className="flex justify-between space-x-4 mt-4">
              <button onClick={() => setShowDeleteModal(false)} className="bg-gray-600 text-white px-4 py-2 rounded">
                Avbryt
              </button>
              <button onClick={confirmDeleteUser} className="bg-red-600 text-white px-4 py-2 rounded">
                Ta bort
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

export default MembersPage;
