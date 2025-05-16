import { useState, useEffect } from "react";
import { useAddSurveyMutation, useDeleteSurveyMutation, useCopySurveyMutation  } from "../../store/api/userApiSlice";
import { useGetAllSurveysQuery } from "../../store/api/adminApiSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import Header from "../../components/header";
import { IoEllipsisHorizontal, IoWarning, IoClose } from "react-icons/io5";
const AdminDashboard = () => {
    const [surveys, setSurveys] = useState<{ surveyId: number; title: string; creator_name: string; created_at: string; description?: string; }[]>([]);
    const [loading, setLoading] = useState(true);
    const [addSurvey] = useAddSurveyMutation();
    const [deleteSurvey] = useDeleteSurveyMutation();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [sortTitleAsc, setSortTitleAsc] = useState(true);
    const [sortDateAsc, setSortDateAsc] = useState(true);
    const [sortCreatorAsc, setSortCreatorAsc] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const navigate = useNavigate();
    const [surveyMenupopup, setSurveyMenupopup] = useState<number | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [surveyToDelete, setSurveyToDelete] = useState<number | null>(null);
    const [copySurvey] = useCopySurveyMutation();

    const userId = Cookies.get("userId");
    const token = Cookies.get("token");
    if (!userId || !token) {
        navigate("/login");
    }
    const { data } = useGetAllSurveysQuery({ userId: Number(userId) });
    useEffect(() => {
        if (Array.isArray(data)) { 
            setSurveys(data.map(survey => ({
                surveyId: survey.id,
                title: survey.title,
                creator_name: survey.creator_name,
                created_at: survey.created_at
            })));
            setLoading(false);
        } else {
            setSurveys([]);
        }
    }, [data]);
    
    const handleCreateSurvey = async () => {
        if (title && description) {
            const response = await addSurvey({ SurveyCreator: Number(userId), SurveyName: title, SurveyDescription: description });
            console.log(response?.data);
            if (response?.data?.surveyId) {
                setSurveys([...surveys, {
                    surveyId: response.data.surveyId,
                    title, description,
                    created_at: "",
                    creator_name: ""
                }]);
                setIsModalOpen(false);
                setTitle("");
                setDescription("");
                navigate(`/admin/survey-creation/${response.data.surveyId}`);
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

    const sortByTitle = () => {
        const sorted = [...surveys].sort((a, b) => {
            return sortTitleAsc
                ? a.title.localeCompare(b.title)
                : b.title.localeCompare(a.title);
        });
        setSurveys(sorted);
        setSortTitleAsc(!sortTitleAsc);
    };

    const sortByDate = () => {
        const sorted = [...surveys].sort((a, b) => {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortDateAsc ? dateA - dateB : dateB - dateA;
        });
        setSurveys(sorted);
        setSortDateAsc(!sortDateAsc);
    };
    
    const sortByCreator = () => {
        const sorted = [...surveys].sort((a, b) => {
            return sortCreatorAsc
                ? a.creator_name.localeCompare(b.creator_name)
                : b.creator_name.localeCompare(a.creator_name);
        });
        setSurveys(sorted);
        setSortCreatorAsc(!sortCreatorAsc);
    };

    useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as HTMLElement;
        if (!target.closest(".popup-menu") && !target.closest(".popup-button")) {
            setSurveyMenupopup(null);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const confirmDeleteSurvey = (surveyId: number) => {
        setSurveyToDelete(surveyId);
        setIsDeleteModalOpen(true);
        setSurveyMenupopup(null);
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
                window.location.reload();
            } else {
                toast.error("Misslyckades att kopiera formulär");
            }
        } catch (error) {
            toast.error("Ett fel inträffade vid kopiering");
        }
        setSurveyMenupopup(null);
    };

    return (
        <>
            <Header/>
            <div className="w-full h-min-screen">
                <div className="flex justify-between items-center flex-wrap px-4 mt-4">
                    {/* Vänster: Skapa formulär-knapp */}
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                        Skapa formulär
                    </button>

                    <div className="flex items-center gap-2 flex-wrap mt-2 sm:mt-0">
                        <button
                            onClick={sortByTitle}
                            className="px-4 py-2 bg-slate-500 text-white rounded-md hover:bg-slate-600"
                        >
                            Titel ({sortTitleAsc ? "A-Ö" : "Ö-A"})
                        </button>
                        <button
                            onClick={sortByDate}
                            className="px-4 py-2 bg-slate-500 text-white rounded-md hover:bg-slate-600"
                        >
                            Datum ({sortDateAsc ? "Äldst" : "Nyast"})
                        </button>
                        <button
                            onClick={sortByCreator}
                            className="px-4 py-2 bg-slate-500 text-white rounded-md hover:bg-slate-600"
                        >
                            Skapare ({sortCreatorAsc ? "A-Ö" : "Ö-A"})
                        </button>
                        <input
                            type="text"
                            placeholder="Sök på titel, skapare eller datum..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="px-4 py-2 border border-gray-400 rounded-md w-72"
                        />
                    </div>
                </div>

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
                                <button onClick={handleCreateSurvey} className="px-4 py-2 bg-red-600 text-white rounded-md">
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
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mx-4">
                            {surveys
                              .filter(survey => {
                                const term = searchTerm.toLowerCase();
                                return (
                                  survey.title.toLowerCase().includes(term) ||
                                  survey.creator_name.toLowerCase().includes(term) ||
                                  new Date(survey.created_at).toLocaleDateString().includes(term)
                                );
                              }).map((survey, index) => (
                                <div key={index} className="bg-white rounded-md shadow-lg overflow-visable flex flex-col justify-between min-h-[170px] cursor-pointer">
                                <div>
                                    <div className="h-24 bg-red-600 cursor-pointer" onClick={() => navigate(`/admin/survey-creation/${survey.surveyId}`)}></div>
                                    <div className="flex items-center justify-between py-2 px-4 cursor-pointer" onClick={() => navigate(`/admin/survey-creation/${survey.surveyId}`)}>
                                        <h2 className="text-base text-wrap text-gray-700" title={survey.title}>
                                        {survey.title.length > 20 ? `${survey.title.substring(0, 15)}...` : survey.title}
                                        </h2>
                                        <p className="text-sm text-gray-500">{new Date(survey.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="relative flex justify-end p-2">
                                    {!isModalOpen && (
                                        <>
                                            <button onClick={(e) => {
                                                e.stopPropagation();
                                                setSurveyMenupopup(surveyMenupopup === survey.surveyId ? null : survey.surveyId);
                                            }}
                                                className="popup-button text-gray-700 hover:text-gray-800 pr-2 cursor-pointer">
                                                <IoEllipsisHorizontal size={24} title="Meny val" />
                                            </button>
                                            {surveyMenupopup === survey.surveyId && (
                                                <div className="popup-menu absolute right-0 mt-7 bg-white border border-slate-200 rounded shadow-sm z-50">
                                                    <button onClick={() => handleCopySurvey(survey.surveyId)}
                                                        className="block px-8 py-4 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                                                        Kopiera
                                                    </button>
                                                    <button onClick={() => confirmDeleteSurvey(survey.surveyId)}
                                                        className="block px-8 py-4 text-sm text-gray-700 hover:bg-gray-100 w-full text-left">
                                                        Radera
                                                    </button>
                                                </div>
                                            )}
                                        </>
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
                    <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-2 left-2 text-gray-500 hover:text-gray-700">
                        <IoClose size={20} />
                    </button>
                    <IoWarning size={40} className="text-amber-400 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold mb-4 text-center">Vill du verkligen radera detta formulär?</h2>
                    <div className="flex justify-end gap-2">
                        <button onClick={handleConfirmDelete} className="px-4 py-2 bg-red-600 text-white rounded-md mt-2 hover:bg-red-600">
                        Radera
                        </button>
                    </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AdminDashboard;
