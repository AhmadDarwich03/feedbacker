import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const TemplateListPage = () => {
  const navigate = useNavigate();

  const templates = [
    { id: "medarbetarundersokning", title: "Medarbetarundersökning" },
  ];

  const handleUseTemplate = async (templateId: string) => {
    try {
      const res = await fetch(`/api/user/survey/get-survey-template/${templateId}`);
      
      if (!res.ok) throw new Error("Kunde inte hämta mallen");
  
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Svar är inte JSON – servern kanske skickar HTML?");
      }
  
      const json = await res.json();
      console.log(json);
      toast.success("Mallen har laddats in!");
  
    } catch (error) {
      console.error("Error fetching template:", error);
      toast.error("Kunde inte hämta mallen");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-4">Välj en mall</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mx-4">
        {templates.map((template: any) => (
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
}
  

export default TemplateListPage;
