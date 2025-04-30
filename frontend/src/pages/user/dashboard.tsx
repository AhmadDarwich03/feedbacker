import { useState, useEffect } from "react";
import { useAddSurveyMutation, useGetSurveysQuery, useDeleteSurveyMutation, useGetAccountInfoQuery } from "../../store/api/userApiSlice";
import { useCopySurveyMutation } from "../../store/api/mainApiSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import {IoClose, IoWarning, IoEllipsisHorizontal } from "react-icons/io5";


const UserDashboard = () => {
    const [surveys, setSurveys] = useState<{ surveyId: number; title: string; description: string; created_at: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [addSurvey] = useAddSurveyMutation();
    const [deleteSurvey] = useDeleteSurveyMutation();
    const [copySurvey] = useCopySurveyMutation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [name, setName] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [surveyToDelete, setSurveyToDelete] = useState<number | null>(null);
    const [surveyMenupopup, setsurveyMenupopup] = useState<number | null>(null);
    const navigate = useNavigate();

    const userId = Cookies.get("userId");
    const token = Cookies.get("token");
    if (!userId || !token) {
        navigate("/login");
    }
    const { data } = useGetSurveysQuery({ userId: Number(userId) });
    const { data: accountInfo } = useGetAccountInfoQuery(Number(userId));

    useEffect(() => {
        if (Array.isArray(data)) { 
            setSurveys(data.map(survey => ({
                surveyId: survey.id,
                title: survey.title,
                description: survey.description,
                created_at: survey.created_at
            })));
            setLoading(false);
        } else {
            setSurveys([]);
        }
    }, [data]);
    
    useEffect(() => {
        if (accountInfo) {
            setName(accountInfo[0].firstname + " " + accountInfo[0].lastname || "Error");
        }
    }, [accountInfo]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest(".popup-menu") && !target.closest(".popup-button")) {
                setsurveyMenupopup(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleCreateSurvey = async () => {
        if (title && description) {
            const response = await addSurvey({ SurveyCreator: Number(userId), SurveyName: title, SurveyDescription: description });
            console.log(response?.data);
            if (response?.data?.surveyId) {
                setSurveys([...surveys, {
                    surveyId: response.data.surveyId,
                    title, description,
                    created_at: ""
                }]);
                setIsModalOpen(false);
                setTitle("");
                setDescription("");
                navigate(`/survey-creation/${response.data.surveyId}`);
                window.location.reload()
            } else {
                toast.error("Misslyckades att skapa formulär");
            }
        } else {
            toast.error("Vänligen skriv in titel och beskrivning");
        }
    };

    const handleDeleteSurvey = async (surveyId: number) => {
        try {
            const response = await deleteSurvey({ SurveyId: surveyId });
            if (response?.data?.message === "Survey deleted successfully.") {
                setSurveys(surveys.filter(survey => survey.surveyId !== surveyId));
                toast.success("Formulär raderat");
            }
        } catch (error) {
            toast.error("Ett fel inträffade");
        }
    };

    const confirmDeleteSurvey = (surveyId: number) => {
        setSurveyToDelete(surveyId);
        setIsDeleteModalOpen(true);
        setsurveyMenupopup(null);
    };

    const handleConfirmDelete = async () => {
        if (surveyToDelete !== null) {
            await handleDeleteSurvey(surveyToDelete);
            setIsDeleteModalOpen(false);
            setSurveyToDelete(null);
        }
    };

    const handleCopySurvey = async (surveyId: number) => {
        try {
            const response = await copySurvey({ SurveyId: surveyId });
            if (response?.data?.newSurveyId) {
                toast.success("Formulär kopierat");
    
                const original = surveys.find(s => s.surveyId === surveyId);
                const newSurvey = {
                    surveyId: response.data.newSurveyId,
                    title: `KOPIA AV ${original?.title}`,
                    description: original?.description || "",
                    created_at: new Date().toISOString(),
                };
    
                const updatedSurveys = [...surveys, newSurvey].sort((a, b) =>
                    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                );
    
                setSurveys(updatedSurveys);
            } else {
                toast.error("Misslyckades att kopiera formulär");
            }
        } catch (error) {
            toast.error("Ett fel inträffade vid kopiering");
        }
        setsurveyMenupopup(null);
    };
    

    return (
        <>
            <div className="flex justify-end bg-slate-100 p-4">
                <h1 className="text-sm text-gray-800">{name}</h1>
            </div>
            <div className="w-full">
                <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-red-500 text-white rounded-md mt-4 ml-4 hover:bg-red-600 cursor-pointer">
                    Skapa formulär
                </button>

                {isModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-slate-100 bg-opacity-50">
                        <div className="bg-white p-6 rounded-lg shadow-lg w-96">
                            <h2 className="text-xl font-semibold mb-4 text-center">Skapa ett nytt formulär</h2>
                            <input
                                type="text"
                                placeholder="Titel"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-2 border rounded mb-2"
                            />
                            <textarea
                                placeholder="Beskrivning"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full p-2 border rounded mb-2"
                            />
                            <div className="flex justify-end gap-2">
                                <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-300 rounded-md">
                                    Avbryt
                                </button>
                                <button onClick={handleCreateSurvey} className="px-4 py-2 bg-red-500 text-white rounded-md">
                                    Skapa
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <div className="mt-4">
                    {loading ? (
                        <p className="ml-4">Laddar formulär...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mx-4">
                            {surveys.map((survey, index) => (
                                <div key={index} className="bg-white rounded-md shadow-lg cursor-pointer flex flex-col justify-between min-h-[170px]">
                                    <div onClick={() => navigate(`/survey-creation/${survey.surveyId}`)}>
                                        <div className="h-24 bg-red-600 rounded-t-md"></div>
                                        <div className="flex justify-between items-center py-2 px-4">
                                            <h2 className="text-base text-wrap text-gray-700" title={survey.title}>
                                                {survey.title.length > 20 ? `${survey.title.substring(0, 15)}...` : survey.title}
                                            </h2>
                                            <p className="text-sm text-gray-500">{new Date(survey.created_at).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <div className="relative flex justify-end p-2">
                                        {!isModalOpen && (
                                            <button onClick={() => setsurveyMenupopup(surveyMenupopup === survey.surveyId ? null : survey.surveyId)}
                                                className="popup-button text-gray-700 hover:text-gray-800 pr-2 cursor-pointer">
                                                <IoEllipsisHorizontal size={20} />
                                            </button>
                                        )}
                                        {!isModalOpen && surveyMenupopup === survey.surveyId && (
                                            <div className="popup-menu absolute right-0 mt-7 bg-white border border-slate-200 rounded shadow-sm z-10">
                                                <button onClick={() => handleCopySurvey(survey.surveyId)}
                                                    className="block px-8 py-4 text-sm text-gray-700 hover:bg-gray-100 w-full text-let">
                                                    Kopiera
                                                </button>
                                                <button onClick={() => confirmDeleteSurvey(survey.surveyId)}
                                                    className="block px-8 py-4 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                                                    Radera
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            {isDeleteModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-slate-100 bg-opacity-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative">
                        <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">
                            <IoClose size={20} />
                        </button>
                        <IoWarning size={40} className="text-amber-400 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-4 text-center">Vill du verkligen radera detta formulär?</h2>
                        <div className="flex justify-end gap-2">
                            <button onClick={handleConfirmDelete} className="px-4 py-2 bg-red-500 text-white rounded-md mt-2 hover:bg-red-600">
                                Radera
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default UserDashboard;
