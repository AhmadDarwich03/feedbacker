import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { IoArrowBack } from "react-icons/io5";
import { useState } from "react";
import { useForgotPassWordMutation } from "../../store/api/mainApiSlice";

const ForgotPassWord = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [forgotPassword, { isLoading }] = useForgotPassWordMutation();

    const handleButtonClick = async () => {
        if (!email) {
            toast.error("Fyll i din e-postadress!");
            return;
        }
        try {
            await forgotPassword({ email }).unwrap();
            toast.success("Instruktioner har skickats till din e-postadress!");
            navigate("/login");
        } catch (error: any) {
            toast.error(error?.data?.message || "Något gick fel. Försök igen.");
        }
    };

    const handleKeyPress = async (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            e.preventDefault();
            await handleButtonClick();
        }
    };

    return (
        <div className="flex justify-center items-start min-h-screen bg-gray-100">
            <IoArrowBack
                className="text-gray-600 text-2xl cursor-pointer hover:text-gray-700 absolute top-4 left-4"
                onClick={() => navigate("/login")}
            />
            <div className="w-200 bg-white p-4 mt-8 rounded-lg justify-center items-center flex flex-col shadow-md">
                <img
                    src="/TV_logo_Horisontal_rod_RGB.png"
                    alt="logo"
                    className="w-80 mx-auto mb-8"
                />
                <hr className="w-full mt-2 border border-gray-300 mb-8" />

                <h1 className="text-2xl my-2">Glömt ditt lösenord?</h1>
                <p>Ingen fara! skriv in din e-postadress så skickar vi instruktioner till dig.</p>
                <form className="flex flex-col w-2/3 mt-4" onKeyDown={handleKeyPress}>
                    <label className="text-gray-700 font-medium mb-1">E-post</label>
                    <input
                        type="email"
                        placeholder="E-post"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="border border-gray-300 rounded-lg p-2 mb-4"
                    />
                </form>
                <button
                    className={`w-30 py-2 mt-4 text-white bg-red-600 rounded-lg hover:bg-red-600 ${
                        isLoading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                    onClick={handleButtonClick}
                    disabled={isLoading}>
                    {isLoading ? "Skickar..." : "Skicka"}
                </button>
            </div>
        </div>
    );
};

export default ForgotPassWord;
