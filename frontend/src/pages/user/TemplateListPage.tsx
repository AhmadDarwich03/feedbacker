import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useCreateSurveyFromTemplateMutation } from "../../store/api/userApiSlice";
import Cookies from "js-cookie";

const TemplateListPage = () => {
  const navigate = useNavigate();
  const [createSurveyFromTemplate] = useCreateSurveyFromTemplateMutation();

  const templates = [
    { id: "medarbetarundersokning", title: "Medarbetarundersökning" },
  ];

  // Hämtar mallar från servern när användaren klickar på en mall
  const handleUseTemplate = async (templateId: string) => {
    try {
      const res = await fetch(`http://localhost:5172/api/user/survey/get-survey-template/${templateId}`);
      if (!res.ok) throw new Error("Kunde inte hämta mallen");

      // Kollar om svaret är JSON
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Svaret är inte JSON");
      }
      //Läser in mallen som ett JSON-objekt
      const template = await res.json();
      console.log("Mallen:", template);

      //Hämtar user-id från cookies och omvandlar det till ett heltal
      const userId =parseInt(Cookies.get("userId") || "0", 10);
      //Om talet är giltigt så sätts det i SurveyCreator-mallen
      if (userId <= 0) {
        toast.error("Ogiltigt användar-ID");
        return;
      }
      template.SurveyCreator = userId
      const response = await createSurveyFromTemplate(template).unwrap();
      
      //Navigera till formuläret.
      toast.success("Mallen har laddats in!");
      navigate(`/survey-creation/${response.surveyId}`);
    } catch (error) {
      console.error("Error fetching template:", error);
      toast.error("Kunde inte hämta mallen");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-4">Välj en mall</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mx-4">
        {templates.map((template) => (
          <div
            key={template.id}
            className="bg-white rounded-md shadow-lg overflow-hidden cursor-pointer"
            onClick={() => handleUseTemplate(template.id)}
          >
            <div className="h-24 bg-red-600"></div>
            <div className="flex justify-between items-center py-2 px-4">
              <h2 className="text-lg font-bold">{template.title}</h2>
            </div>
            <div className="px-4 pb-4">
              <p className="text-sm text-gray-500">Klicka för att använda mall</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TemplateListPage;
