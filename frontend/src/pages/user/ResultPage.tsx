import { IoArrowBack, IoPeopleOutline, IoShareSocialOutline } from "react-icons/io5";
import { useGetParticipantsQuery, useGetSurveyAnswersQuery } from "../../store/api/userApiSlice";
import { useGetSurveyQuestionsQuery } from "../../store/api/mainApiSlice";
import { useParams, useNavigate } from "react-router-dom";
import Answers from "./components/Answers";
import Cookies from "js-cookie";

const ResultPage = () => {
  const navigate = useNavigate();
  const userId = Cookies.get("userId");
  const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);

  const { data: surveyAnswers, error: surveyAnswersError } = useGetSurveyAnswersQuery({
    SurveyId: numericSurveyId,
    userId: parseInt(userId || "0", 10),
  });
  
  if (
    surveyAnswersError &&
    "status" in surveyAnswersError &&
    surveyAnswersError.status === 401
  ) {
    navigate("/error404");
  }


  const { data: participants, isLoading, isError } = useGetParticipantsQuery({ SurveyId: numericSurveyId });
  const { data: surveyQuestions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
 


const shareButton = () => {
  const shareUrl = `${window.location.origin}/survey/${surveyId}`;
  navigator.clipboard.writeText(shareUrl) // kopiera länken till urklipp
  alert("Länken har kopierats till urklipp!"); // visa en alert
};

  return (
    <>
      <div className="flex justify-start items-center mt-2 ml-2 mb-4">
        <button className="px-4 py-2 text-white text-sm flex items-center hover:text-gray-900 group" onClick={() => window.history.back()}>
          <IoArrowBack className="mr-2 text-2xl" />
          <span>Tillbaka</span>
        </button>
        <button className="mr-4 px-4 py-2 text-white bg-blue-500 rounded flex items-center hover:bg-blue600"
        onClick={shareButton}>
          <IoShareSocialOutline className="mr-2 text-2xl" />
          <span>Dela</span>
        </button>
      </div>
      <div className="flex m-h-screen mr-2 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
        <div className="w-4/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto">
          <div className="p-4 py-8">
            <div className="border-b-2 border-gray-300 pb-4">
              <h2 className="text-lg font-semibold">Antal svar</h2>
              <div className="flex items-center justify-between mt-4 text-3xl">
                {isLoading ? (
                  <p>Laddar...</p>
                ) : isError ? (
                  <p>Fel</p>
                ) : (
                  <>
                    <p>{participants?.count || 0} st</p>
                    <IoPeopleOutline size={42} />
                  </>
                )}
              </div>
            </div>
            {surveyQuestions?.map((question: any, index: number) => (
              <Answers
                key={index}
                question={question}
                answers={surveyAnswers?.filter((a: any) => a.question_id === question.id) || []}
                index={index}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ResultPage;
