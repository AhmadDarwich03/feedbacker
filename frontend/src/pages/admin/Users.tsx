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

import { Navigate } from "react-router-dom"; //React-router-dom för navigering
import { IoPencilOutline, IoTrashOutline, IoWarningOutline } from "react-icons/io5"; //Importera ikoner för redigering och borttagning.
import { useState } from "react"; //Hantera lokala tillstånd i komponenten.

interface Member { //Member interface. Detta definierar strukturen för en användare.
  id: number; 
  firstname: string;
  lastname: string;
  email: string;
  role: string;
}

/*
//Är användaren inloggad och har admin-roll?
const MembersPage = () => {
  // Hämta användarinformation från Redux store
  const user = useSelector((state: RootState) => state.auth.user);

  // Kontrollera om användaren är inloggad och har rollen "admin"
  if (!user || user.role !== "admin") {
    return <Navigate to="/" />; // Navigera bort om användaren inte är admin
  }
  // Om användaren är inloggad och är admin, fortsätt med att hämta användardata.
*/

const MembersPage = () => {
  const { data: members, error, isLoading, refetch} = useGetAllUsersQuery();

  const [updateUserRole] = useUpdateUserRoleMutation();
  const [updateFirstName] = useUpdateFirstNameMutation();
  const [updateLastName] = useUpdateLastNameMutation();
  const [updateEmail] = useUpdateEmailMutation();
  const [updatePassword] = useUpdatePasswordMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [createUser] = useCreateUserMutation(); //kolla så den är korrekt

  const [newUser, setNewUser] = useState({ //newUser = Håller information om en ny användare som ska registreras.
    FirstName: "",
    LastName: "",
    Email: "",
    Password: "",
    Role: "operator",
  });

  const [editUserId, setEditUserId] = useState<number | null>(null); //editUserId = Håller id för användaren som redigeras.
  const [editedUser, setEditedUser] = useState<Partial<Member>>({}); //editedUser = Håller information om användaren som redigeras.
  const [newPassword, setNewPassword] = useState<string>(""); //newPassword = Håller det nya lösenordet för användaren som redigeras.

  const [showRegisterForm, setShowRegisterForm] = useState(false);  //Styr olika formulär som visas.
  const [showDeletedUsers, setShowDeletedUsers] = useState(false);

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

  const handleChange = (mutationFn: (payload: any) => void, payload: any) => {
    mutationFn(payload); //anropar mutationFn med payload.
  };
  
  // Hantera registrering av ny användare
  const handleRegister = async (e: React.FormEvent) => {
    console.log("Skickar användardata:", JSON.stringify(newUser, null, 2));
    e.preventDefault();
    try {
      const response = await createUser(newUser).unwrap();
      console.log("Registrerad användare:", response);
      setNewUser({ FirstName: "", LastName: "", Email: "", Password: "", Role: "" });
      setShowRegisterForm(false);
    } catch (err: any) {
      console.error("Registrering misslyckades:", err);
      if (err?.data?.message) {
        alert("Fel: " + err.data.message); // visar fel från backend om det finns
      } else {
        alert("Registreringen misslyckades.");
      }
    }
  };
  
  // Hantera registreringsformuläret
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

  if (isLoading) return <p>Loading users...</p>;
  if (error) return <p>Error loading users.</p>;

  console.log("Members data:", members);
  console.log("Error:", error);


  return (
    <div className="max-w-6xl mx-auto mt-10">
      <h1 className="text-2xl font-bold mb-4">Användare</h1>

      {/* Knappar över formuläret */}
      <div className="flex justify-end space-x-2 mb-4">
        <button onClick={() => setShowRegisterForm(!showRegisterForm)} className="bg-red-700 text-white px-4 py-2 rounded">
          Skapa ny användare
        </button>
        <button onClick={() => setShowDeletedUsers(!showDeletedUsers)} className="bg-red-700 text-white px-4 py-2 rounded">
          Visa borttagna användare
        </button>
      </div>

      {/* Registeringsformulär Modal*/}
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
            setShowEditModal(false); // Stäng modalen efter sparning
          }}
          className="bg-green-600 text-white px-4 py-2 rounded" //Spara knapp
        >
          Spara
        </button>
        <button
          onClick={() => setShowEditModal(false)} // Stäng modalen utan att spara
          className="bg-red-600 text-white px-4 py-2 rounded" //Avbyt knapp
        >
          Avbryt
        </button>
      </div>
    </div>
  </div>
)}
{/* Registreringsformulär för nya användare*/}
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

      {/* Anvädar lista */}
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
                <button onClick={() => openEditForm(member)} className="text-blue-600 hover:text-blue-800">
                    <IoPencilOutline size={20} />
                  </button>
                  <button onClick={() => openDeleteModal(member)} className="text-red-600 hover:text-red-800">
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

      {/* Future Deleted Users List */}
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
