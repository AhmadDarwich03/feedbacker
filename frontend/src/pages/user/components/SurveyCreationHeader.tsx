import { IoPieChartOutline , IoPaperPlaneOutline , IoEyeOutline, IoEyeSharp, IoClose, IoAlbumsOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import { useSendSurveyMutation, useSaveSurveyAsTemplateMutation } from "../../../store/api/userApiSlice";

const SurveyHeader = ({ surveyId, surveyName }: { surveyId: number; surveyName: string }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState<string>("");
  const [emailList, setEmailList] = useState<string[]>([]);
  const [sendSurvey] = useSendSurveyMutation();
  const [saveSurveyAsTemplate] = useSaveSurveyAsTemplateMutation();

  const handleAddEmail = () => {
    if (emailInput.trim() !== "") {
      setEmailList([...emailList, emailInput.trim()]);
      setEmailInput("");
    }
  };
  const handleSend = async () => {
    try {
      setIsModalOpen(false);
      await sendSurvey({ SurveyId: surveyId, SurveyTitle: surveyName, Emails: emailList }).unwrap();
      toast.success("Enkäten har skickats till e-postadresserna.");
      setEmailList([]);
      setEmailInput("");
    } catch (error) {
      console.error("Error sending survey:", error);
      toast.error("Ett fel har inträffat.");
    }
  };

  const handleSaveAsTemplate = async () => {
    try {
      await saveSurveyAsTemplate({ SurveyId: surveyId }).unwrap();
      toast.success("Enkäten har sparats som en mall.");
    } catch (error: any) {
      toast.error("Ett fel har inträffat.");
    }
  };

  const navigate = useNavigate();
  return (
    <div className="flex justify-end gap-6 mt-2 mr-6">
      <button className="px-4 py-2 text-gray-700 text-sm flex items-center hover:text-gray-900 group"
        onClick={() => navigate(`/preview/${surveyId}/${encodeURIComponent(surveyName)}`)}>
        <IoEyeOutline className="mr-2 group-hover:hidden" />
        <IoEyeSharp className="mr-2 hidden group-hover:block" />
        Förhandsvisning
      </button>

      <button className="px-4 py-2 bg-red-600 text-white text-sm rounded-full flex items-center hover:bg-red-700"
          onClick={handleSaveAsTemplate}>
          <IoAlbumsOutline className="mr-2" />
          Spara som mall
      </button>

      <div className="relative inline-block">
        <button className="px-4 py-2 bg-red-600 text-white text-sm rounded-full flex items-center hover:bg-red-700"
          onClick={() => setIsModalOpen(true)}>
          <IoPaperPlaneOutline className="mr-2" />
          Skicka
        </button>
        {isModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white px-4 py-8 rounded-lg shadow-lg w-96 relative z-50">
              <button className="absolute top-2 left-2 text-gray-500 hover:text-gray-700" title="Stäng"
                onClick={() => setIsModalOpen(false)}>
                <IoClose size={20} />
              </button>
              <div className="my-4">
                <input
                  className="w-full p-2 border border-gray-300 rounded text-sm"
                  placeholder="Skriv in e-postadress"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddEmail();
                    }
                  }}
                />
                <button className="mt-2 w-full bg-slate-600 text-white text-sm py-2 rounded hover:bg-slate-700"
                  onClick={handleAddEmail}>
                  Lägg till e-post
                </button>
            </div>
              {emailList.length > 0 && (
                <div className="border border-gray-300 rounded mb-2 max-h-40 overflow-y-auto">
                  {emailList.map((email, index) => (
                    <div key={index} className={`p-2 text-sm flex justify-between items-center ${index % 2 === 0 ? "bg-gray-200" : "bg-white"}`}>
                      <span>{email}</span>
                      <button className="text-gray-500 hover:text-gray-700" onClick={() => setEmailList(emailList.filter((_, i) => i !== index))}>
                        <IoClose size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-end">
                <button className="px-4 py-2 bg-red-600 text-white text-sm rounded hover:bg-red-700" onClick={handleSend}>
                  Skicka
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <button className="px-4 py-2 bg-red-600 text-white text-sm rounded-full flex items-center hover:bg-red-700"
        onClick={() => navigate(`/result/${surveyId}/${encodeURIComponent(surveyName)}`)}>
        <IoPieChartOutline className="mr-2" />
        Resultat
      </button>
    </div>
  );
};

export default SurveyHeader;
