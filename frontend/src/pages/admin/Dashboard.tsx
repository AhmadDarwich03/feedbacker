import { useState, useEffect } from "react";
import { useAddSurveyMutation, useDeleteSurveyMutation } from "../../store/api/userApiSlice";
import { useGetAllSurveysQuery } from "../../store/api/adminApiSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { LuTrash } from "react-icons/lu";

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

    const userId = Cookies.get("userId");
    const token = Cookies.get("token");
    const userRole = Cookies.get("userRole");
    console.log(userRole);
    if (!userId || !token) {
        navigate("/login");
    }
    const { data } = useGetAllSurveysQuery({ userId: Number(userId) });

    console.log(data);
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

    return (
        <>
            <div className="flex justify-end bg-slate-100 p-4">
                <h1 className="text-sm text-gray-800">{"Admin"}</h1>
            </div>
            <div className="w-full h-full">
                <div className="flex justify-between items-center flex-wrap px-4 mt-4">
                    {/* Vänster: Skapa formulär-knapp */}
                    <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">
                        Skapa formulär
                    </button>

                    {/* Höger: Sortering + sök */}
                    <div className="flex items-center gap-2 flex-wrap mt-2 sm:mt-0">
                        <button
                            onClick={sortByTitle}
                            className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500"
                        >
                            Titel ({sortTitleAsc ? "A–Ö" : "Ö–A"})
                        </button>
                        <button
                            onClick={sortByDate}
                            className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500"
                        >
                            Datum ({sortDateAsc ? "Äldst" : "Nyast"})
                        </button>
                        <button
                            onClick={sortByCreator}
                            className="px-4 py-2 bg-gray-400 text-white rounded-md hover:bg-gray-500"
                        >
                            Skapare ({sortCreatorAsc ? "A–Ö" : "Ö–A"})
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
                                <div key={index} className="bg-white rounded-md shadow-lg overflow-hidden">
                                <a href={`/admin/survey-creation/${survey.surveyId}`} className="block">
                                    <div className="h-24 bg-red-600"></div>
                                    <div className="flex flex-col justify-between h-full p-4 gap-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1 min-w-0">
                                        <h2 className="font-semibold text-gray-900 text-base">
                                            {survey.title}
                                        </h2>
                                        </div>

                                        <div className="text-sm text-gray-600 text-right ml-4 w-24 shrink-0">
                                        {new Date(survey.created_at).toLocaleDateString()}
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-end">
                                        <div className="text-sm text-gray-600">
                                        <span className="italic">Skapare:</span><br />
                                        <span>{survey.creator_name}</span>
                                        </div>

                                        <button
                                        onClick={() => handleDeleteSurvey(survey.surveyId)}
                                        className="text-gray-700 hover:text-red-600"
                                        >
                                        <LuTrash size={20} />
                                        </button>
                                    </div>
                                    </div>
                                </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;
