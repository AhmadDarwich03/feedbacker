import { IoArrowBack, IoPeopleOutline, IoShareSocialOutline } from "react-icons/io5";
import { useGetParticipantsQuery, useGetSurveyAnswersQuery, useSendSurveyResultMutation } from "../../store/api/userApiSlice";
import { useGetSurveyQuestionsQuery } from "../../store/api/mainApiSlice";
import { useParams, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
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
      toast.error("Lägg till minst en e-postadress.");
      return;
    }

    try {
      await sendSurveyResult({
        SurveyId: numericSurveyId,
        SurveyTitle: surveyQuestions?.[0]?.survey_title || "Enkät",
        Emails: emailList,
      }).unwrap();
      toast.success("Enkäten har skickats!");
      setIsModalOpen(false);
      setEmailList([]);
      setEmailInput("");
    } catch (error) {
      console.error("Enkäten kunde inte skickas", error);
      toast.error("Något gick fel när enkäten skulle skickas.");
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
      <div className="fixed inset-0 bg-black/20 flex justify-center items-center z-50">
      <div className="bg-white pt-8 px-6 pb-6 rounded-xl shadow-lg w-full max-w-md relative flex flex-col items-center">
      {/* Stäng-knappen */}
      <button
        onClick={() => setIsModalOpen(false)}
        className="absolute top-0 left-3 text-gray-500 hover:text-black text-2xl"
      >
        ×
      </button>

      {/* Inputfält för e-post */}
      <input
        type="email"
        placeholder="Skriv in e-postadress"
        value={emailInput}
        onChange={(e) => setEmailInput(e.target.value)}
        className="border border-gray-300 rounded-md p-2 mb-4 w-full focus:outline-none focus:ring-2 focus:ring-red-400"
      />

      {/* Lägg till e-post-knappen */}
      <button
        onClick={addEmailToList}
        className="w-full bg-gray-400 hover:bg-gray-500 text-white py-2 rounded-md mb-4"
      >
        Lägg till e-post
      </button>

      {/* Lista av tillagda e-postadresser */}
      <div className="w-full mb-4 max-h-32 overflow-y-auto">
        {emailList.length > 0 ? (
          emailList.map((email, index) => (
            <div key={index} className="flex justify-between items-center text-sm text-gray-700 border-b py-1">
              {email}
              <button
                onClick={() => removeEmail(email)}
                className="text-red-500 text-xs ml-2 hover:underline"
              >
                Ta bort
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-400 text-sm text-center">Ingen e-post tillagd ännu.</p>
        )}
      </div>

      {/* Skicka-knappen */}
      <button
        onClick={handleSendSurvey}
        className="bg-red-600 hover:bg-red-700 text-white py-2 rounded-md w-full"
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
