import { IoPieChartOutline , IoPaperPlaneOutline , IoEyeOutline, IoEyeSharp } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const SurveyHeader = ({ surveyId, surveyName }: { surveyId: number; surveyName: string }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/survey/${surveyId}/${encodeURIComponent(surveyName)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
    const navigate = useNavigate();
    return (
        <div className="flex justify-end gap-6 mt-2 mr-6">
        <button className="px-4 py-2 text-gray-700 text-sm flex items-center hover:text-gray-900 group" onClick={() => navigate(`/preview/${surveyId}/${encodeURIComponent(surveyName)}`)}>
          <IoEyeOutline className="mr-2 group-hover:hidden" />
          <IoEyeSharp className="mr-2 hidden group-hover:block" /> Förhandsvisning
        </button>
        <div className="relative inline-block">
          <button
            className="px-4 py-2 bg-red-500 text-white text-sm rounded-full flex items-center hover:bg-red-600"
            onClick={() => setShowPopup(!showPopup)}
          >
            <IoPaperPlaneOutline className="mr-2" />
            Dela
          </button>

          {showPopup && (
            <div className="absolute z-10 mt-2 w-64 bg-white border border-gray-300 rounded-lg shadow-lg p-2">
              <p className="text-sm mb-2 break-all">{`${window.location.origin}/survey/${surveyId}/${encodeURIComponent(surveyName)}`}</p>
              <button
                onClick={handleCopy}
                className="w-full bg-gray-200 hover:bg-gray-300 text-sm py-1 px-3 rounded"
              >
                {copied ? "Kopierat!" : "Kopiera länk"}
              </button>
            </div>
          )}
        </div>
        <button 
          className="px-4 py-2 bg-red-500 text-white text-sm rounded-full flex items-center hover:bg-red-600"
          onClick={() => navigate(`/result/${surveyId}/${encodeURIComponent(surveyName)}`)}>
          <IoPieChartOutline className="mr-2" />
          Resultat
        </button>
      </div>
    );
}

export default SurveyHeader;