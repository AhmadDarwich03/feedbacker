import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useState } from "react";
import { useResetPassWordMutation } from "../../store/api/mainApiSlice";

const ResetPassWord = () => {
    const navigate = useNavigate();
    const { token } = useParams();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [resetPassword, {isLoading}] = useResetPassWordMutation();

      if (!token) {
        navigate("/login");
        return
    }

    const handleButtonClick = async () => {
        if (password.length < 6) {
            toast.error("Lösenordet måste vara minst 6 tecken långt!");
            return;
        }
        if (password !== confirmPassword) {
            toast.error("Lösenorden matchar inte!");
            return;
        }
        try {
            await resetPassword({ NewPassword: password, token }).unwrap();
            toast.success("Lösenordet är återställt!");
            navigate("/login");
        } catch (error) {
            toast.error("Misslyckades med att återställa lösenordet!");
        }
    };

    return (
        <div className="flex justify-center items-start min-h-screen bg-gray-100">
            <div className="w-200 bg-white p-4 mt-8 rounded-lg mt-4 jsutify-center items-center flex flex-col shadow-md">
                <img
                    src="/TV_logo_Horisontal_rod_RGB.png"
                    alt="logo"
                    className="w-80 mx-auto mb-8"
                />
                <hr className="w-full mt-2 border border-gray-300 mb-8" />

                <h1 className="text-2xl my-2">Återställ lösenord</h1>
                <form className="flex flex-col w-2/3 mt-4">
                    <label className="text-gray-700 font-medium mb-1">Nytt lösenord</label>
                    <input
                        type="password"
                        placeholder="Nytt lösenord"
                        className="border border-gray-300 rounded-lg p-2 mb-4"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <label className="text-gray-700 font-medium mb-1">Bekräfta lösenord</label>
                    <input
                        type="password"
                        placeholder="Bekräfta lösenord"
                        className="border border-gray-300 rounded-lg p-2 mb-4"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </form>
                <button
                    className="w-30 py-2 mt-4 text-white bg-red-600 rounded-lg hover:bg-red-700 transition duration-300"
                    onClick={handleButtonClick}>
                    {isLoading ? "Återställer..." : "Återställ"}
                </button>
            </div>
        </div>
    );
};

export default ResetPassWord;
