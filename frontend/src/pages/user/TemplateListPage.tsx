import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGetAllSurveysQuery, useGetSurveyTemplateQuery, useCreateSurveyFromTemplateMutation, useGetAccountInfoQuery } from "../../store/api/userApiSlice";
import {toast} from "react-toastify";
import cookies from "js-cookie";
const TemplateListPage = () => {
  const { data: templates, isLoading, isError } = useGetAllSurveysQuery();
  const [createSurveyFromTemplate] = useCreateSurveyFromTemplateMutation();
  const navigate = useNavigate();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const { data: surveyTemplate } = useGetSurveyTemplateQuery({ Template: selectedTemplateId! },{ skip: !selectedTemplateId });
  const userId = cookies.get("userId");

  if (!userId) {
    navigate("/login");
  }

  const [name, setName] = useState("");
  const { data: accountInfo } = useGetAccountInfoQuery(Number(userId));

  useEffect(() => {
        if (accountInfo) {
            setName(accountInfo[0].firstname + " " + accountInfo[0].lastname || "Error");
        }
    }, [accountInfo]);

  useEffect(() => {
    const createSurvey = async () => {
      if (!surveyTemplate) return;

      try {
        const templateData = {
          SurveyCreator: userId,
          SurveyName: surveyTemplate.SurveyName,
          SurveyDescription: surveyTemplate.SurveyDescription,
          Questions: surveyTemplate.Questions,
        };


        await createSurveyFromTemplate(templateData).unwrap();
        toast.success("Enkäten skapades från mallen!");
        navigate(`/`);
        navigate(0);
      } catch (error) {
        toast.error("Ett fel har inträffat. Försök igen senare.");
      } finally {
        setSelectedTemplateId(null);
      }
    };

    if (surveyTemplate) {
      createSurvey();
    }
  }, [surveyTemplate, createSurveyFromTemplate]);

  if (isLoading) return <p>Laddar mallar...</p>;
  if (isError) return <p>Kunde inte hämta mallar.</p>;

  return (
    <>
    <div className="flex justify-end bg-slate-100 p-4">
      <h1 className="text-sm text-gray-800">{name}</h1>
    </div>
      <div className="p-8">
        <h1 className="text-2xl font-semibold mb-4 ml-4">Tillgängliga mallar</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mx-4">
          {Object.entries(templates).map(([templateId, templateTitle]) => (
            <div
              key={templateId}
              className="bg-white rounded-md shadow-lg overflow-hidden cursor-pointer"
              onClick={() => setSelectedTemplateId(templateId)}
            >
              <div className="h-24 bg-red-600"></div>
              <div className="flex justify-between items-center py-2 px-4">
                <h2 className="text-lg font-bold">{templateTitle as string}</h2>
              </div>
              <div className="px-4 pb-4">
                <p className="text-sm text-gray-500">{templateId}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default TemplateListPage;
