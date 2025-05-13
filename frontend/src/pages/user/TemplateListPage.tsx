import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoCloseOutline } from "react-icons/io5";
import { IoWarning, IoClose } from "react-icons/io5";
import { useGetAllTemplatesQuery, useGetSurveyTemplateQuery, useCreateSurveyFromTemplateMutation, useGetAccountInfoQuery, useDeleteSurveyTemplateMutation } from "../../store/api/userApiSlice";
import {toast} from "react-toastify";
import cookies from "js-cookie";
const TemplateListPage = () => {
  const { data: templates, isLoading, isError, refetch } = useGetAllTemplatesQuery();
  const [createSurveyFromTemplate] = useCreateSurveyFromTemplateMutation();
  const [deleteSurveyTemplate, { isLoading: isDeleting }] = useDeleteSurveyTemplateMutation();
  const navigate = useNavigate();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const { data: surveyTemplate } = useGetSurveyTemplateQuery({ Template: selectedTemplateId! },{ skip: !selectedTemplateId });
  const userId = cookies.get("userId");
  const userRole = cookies.get("userRole");
  if (!userId) {
    navigate("/login");
  }

  const [name, setName] = useState("");
  const { data: accountInfo } = useGetAccountInfoQuery(Number(userId));

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);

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
        await refetch();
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

  const handleDelete = async (templateId: string) => {
    try {
      await deleteSurveyTemplate({ template: templateId }).unwrap();
      toast.success("Mallen raderades!");
      refetch();
    } catch (error) {
      toast.error("Ett fel har inträffat. Försök igen senare.");
    }
  };

  const confirmDeleteTemplate = (templateId: string) => {
    setTemplateToDelete(templateId);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (templateToDelete !== null) {
      await handleDelete(templateToDelete);
      setIsDeleteModalOpen(false);
      setTemplateToDelete(null);
    }
  };

  if (isLoading) return <p>Laddar mallar...</p>;
  if (isError) return <p>Kunde inte hämta mallar.</p>;

  return (
    <>
    <div className="flex justify-end bg-slate-100 p-4">
      <h1 className="text-sm text-gray-800">{name}</h1>
    </div>
        <h1 className="text-2xl font-bold text-center mb-4 mt-4">Tillgängliga mallar</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mx-4">
          {Object.entries(templates).map(([templateId, templateTitle]) => (
            <div
              key={templateId} className="bg-white rounded-md shadow-lg cursor-pointer min-h-[170px]"
              onClick={() => setSelectedTemplateId(templateId)}>
              <div className="h-24 bg-red-600 rounded-t-md"></div>
                <div className="flex flex-col py-2 px-4">
                <h2 className="text-base text-wrap text-gray-700"
                  title={templateTitle as string}>
                  {(templateTitle as string).length > 25
                  ? `${(templateTitle as string).substring(0, 20)}...`
                  : (templateTitle as string)}
                </h2>
                <div className="flex justify-end">
                  {userRole === "admin" && (
                    <button
                      className="text-red-600 hover:text-red-700 cursor-pointer"
                      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                      e.stopPropagation();
                      confirmDeleteTemplate(templateId);
                    }}
                      disabled={isDeleting} title="Radera mall"
                    >
                      <IoCloseOutline size={20} />
                    </button>
                  )}
                </div>
                </div>
            </div>
          ))}
        </div>
        {isDeleteModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-slate-100 bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative">
            <button onClick={() => setIsDeleteModalOpen(false)} className="absolute top-2 right-2 text-gray-500 hover:text-gray-700">
              <IoClose size={28} />
            </button>
            <IoWarning size={40} className="text-amber-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2 text-center mb-4">Är du säker på att du vill radera denna mall?</h2>
            <div className="flex justify-end gap-2">
              <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400">
                Avbryt
              </button>
              <button onClick={handleConfirmDelete} className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">
                Radera
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TemplateListPage;
