import { IoPieChartOutline , IoPaperPlaneOutline , IoEyeOutline, IoEyeSharp } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const SurveyHeader = ({ surveyId, surveyName }: { surveyId: number; surveyName: string }) => {
    const navigate = useNavigate();
    return (
        <div className="flex justify-end gap-6 mt-2 mr-6">
        <button className="px-4 py-2 text-gray-700 text-sm flex items-center hover:text-gray-900 group" onClick={() => navigate(`/survey/${surveyId}/${surveyName}`)}>
          <IoEyeOutline className="mr-2 group-hover:hidden" />
          <IoEyeSharp className="mr-2 hidden group-hover:block" /> Förhandsvisning
        </button>
        <button className="px-4 py-2 bg-red-500 text-white text-sm rounded-full flex items-center hover:bg-red-600 ">
          <IoPaperPlaneOutline className="mr-2" />
          Dela
        </button>
        <button 
          className="px-4 py-2 bg-red-500 text-white text-sm rounded-full flex items-center hover:bg-red-600"
          onClick={() => navigate(`/result/${surveyId}/${surveyName}`)}>
          <IoPieChartOutline className="mr-2" />
          Resultat
        </button>
      </div>
    );
}

export default SurveyHeader;