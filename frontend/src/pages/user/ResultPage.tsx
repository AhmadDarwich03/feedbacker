import { IoArrowBack, IoPeopleOutline, IoShareSocialOutline } from "react-icons/io5";
import { useGetParticipantsQuery, useGetSurveyAnswersQuery, useSendSurveyResultMutation } from "../../store/api/userApiSlice";
import { useGetSurveyQuestionsQuery } from "../../store/api/mainApiSlice";
import { useParams, useNavigate } from "react-router-dom";
import Answers from "./components/Answers";
import Cookies from "js-cookie";
import { useState } from "react";

const ResultPage = () => {
  const navigate = useNavigate();
  const userId = Cookies.get("userId");
  const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);

  const { data: surveyAnswers, error: surveyAnswersError } = useGetSurveyAnswersQuery({
    SurveyId: numericSurveyId,
    userId: parseInt(userId || "0", 10),
  });

  const { data: participants, isLoading, isError } = useGetParticipantsQuery({ SurveyId: numericSurveyId });
  const { data: surveyQuestions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
  const [sendSurveyResult, { isLoading: isSending }] = useSendSurveyResultMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailList, setEmailList] = useState<string[]>([]);

  if (
    surveyAnswersError &&
    "status" in surveyAnswersError &&
    surveyAnswersError.status === 401
  ) {
    navigate("/error404");
  }

  const shareButton = () => {
    const shareUrl = `${window.location.origin}/survey/${surveyId}`;
    navigator.clipboard.writeText(shareUrl);
    alert("Länken har kopierats till urklipp!");
  };

  const addEmailToList = () => {
    const trimmed = emailInput.trim();
    if (trimmed && !emailList.includes(trimmed)) {
      setEmailList([...emailList, trimmed]);
      setEmailInput("");
    }
  };

  const removeEmail = (emailToRemove: string) => {
    setEmailList(emailList.filter(email => email !== emailToRemove));
  };

  const handleSendSurvey = async () => {
    if (emailList.length === 0) {
      alert("Lägg till minst en e-postadress.");
      return;
    }

    try {
      await sendSurveyResult({
        SurveyId: numericSurveyId,
        SurveyTitle: surveyQuestions?.[0]?.survey_title || "Enkät",
        Emails: emailList,
      }).unwrap();
      alert("Enkäten har skickats!");
      setIsModalOpen(false);
      setEmailList([]);
      setEmailInput("");
    } catch (error) {
      console.error("Enkäten kunde inte skickas", error);
      alert("Enkäten kunde inte skickas.");
    }
  };

  return (
    <>
      <div className="flex justify-start items-center mt-2 ml-2 mb-4">
        <button className="px-4 py-2 text-white text-sm flex items-center hover:text-gray-900 group" onClick={() => window.history.back()}>
          <IoArrowBack className="mr-2 text-2xl" />
          <span>Tillbaka</span>
        </button>
        <button className="mr-4 px-4 py-2 text-white bg-green-600 rounded flex items-center hover:bg-green-700" onClick={() => setIsModalOpen(true)}>
          <IoShareSocialOutline className="mr-2 text-2xl" />
          <span>Skicka via e-post</span>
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
            <button className="absolute top-2 right-3 text-gray-600 text-xl" onClick={() => setIsModalOpen(false)}>×</button>
            <input
              type="email"
              placeholder="Skriv in e-postadress"
              className="w-full border p-2 rounded mb-2"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
            />
            <button
              className="w-full bg-gray-400 text-white py-2 rounded mb-4"
              onClick={addEmailToList}
            >
              Lägg till e-post
            </button>

            <ul className="mb-4 max-h-32 overflow-y-auto">
              {emailList.map((email, index) => (
                <li key={index} className="text-sm text-gray-700 flex justify-between items-center">
                  {email}
                  <button
                    onClick={() => removeEmail(email)}
                    className="text-red-500 text-xs ml-2"
                  >
                    Ta bort
                  </button>
                </li>
              ))}
            </ul>

            <button
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 w-full"
              onClick={handleSendSurvey}
              disabled={isSending}
            >
              {isSending ? "Skickar..." : "Skicka"}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ResultPage;
