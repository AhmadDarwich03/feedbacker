import { useState, useEffect } from "react";
import { useGetSurveyAccessQuery, useGetAccountInfoQuery } from "../../store/api/userApiSlice";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";

const SharedResults = () => {
    const [surveys, setSurveys] = useState<{ surveyId: number; title: string; creator_name: string; description: string; created_at: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState("");
    const navigate = useNavigate();

    const userId = Cookies.get("userId");
    const token = Cookies.get("token");
    if (!userId || !token) {
        navigate("/login");
    }
    const { data } = useGetSurveyAccessQuery({ userId: Number(userId) });
    console.log("data", data);

    const { data: accountInfo } = useGetAccountInfoQuery(Number(userId));

    useEffect(() => {
        if (Array.isArray(data)) { 
            setSurveys(data.map(survey => ({
                surveyId: survey.id,
                title: survey.title,
                description: survey.description,
                created_at: survey.created_at,
                creator_name: survey.creator_name,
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


    return (
        <>
            <div className="flex justify-end bg-slate-100 p-4">
                <h1 className="text-sm text-gray-800">{name}</h1>
            </div>
            <div className="mt-4">
                <h1 className="text-2xl font-bold text-center mb-4">Delade resultat</h1>
                {loading ? (
                    <p className="ml-4">Laddar formulär...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mx-4">
                        {surveys.map((survey, index) => (
                            <div key={index} className="bg-white rounded-md shadow-lg cursor-pointer flex flex-col justify-between min-h-[170px]">
                                <div onClick={() => navigate(`/result/${userId}/${survey.title}`)}>
                                    <div className="h-24 bg-red-600 rounded-t-md"></div>
                                    <div className="flex justify-between items-center py-2 px-4">
                                        <h2 className="text-base text-wrap text-gray-700" title={survey.title}>
                                            {survey.title.length > 20 ? `${survey.title.substring(0, 15)}...` : survey.title}
                                        </h2>
                                        <p className="text-sm text-gray-500">{new Date(survey.created_at).toLocaleDateString()}</p>
                                    </div>
                                    <p className="text-sm text-gray-500 pl-4">Skapad av: {survey.creator_name}</p>
                                </div>
                                <div className="relative flex justify-end p-2">
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
};

export default SharedResults;
