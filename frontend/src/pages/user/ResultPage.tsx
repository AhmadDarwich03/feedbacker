import { IoArrowBack, IoPeopleOutline, IoShareSocialOutline,IoCloudDownloadOutline, IoClose} from "react-icons/io5";
import { useGetParticipantsQuery, useGetSurveyAnswersQuery, useSendSurveyResultMutation, useGetSurveyInformationQuery, useSaveAnswersAsExcelMutation } from "../../store/api/userApiSlice";
import { useGetSurveyQuestionsQuery, } from "../../store/api/mainApiSlice";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Cookies from "js-cookie";
import Answers from "./components/Answers";
import { useState } from "react";

const ResultPage = () => {
  const userId = Cookies.get("userId");
  const userRole = Cookies.get("userRole");
  const userIdNumber = parseInt(userId || "0", 10);
  const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);
  const { data: participants, isLoading, isError } = useGetParticipantsQuery({ SurveyId: numericSurveyId });
  const [saveAnswersAsExcel] = useSaveAnswersAsExcelMutation();
  const navigate = useNavigate();

  if (!userId) {
    toast.error("Du är ej behörig till att se resultaten.");
    navigate("/login");
    return;
  }

  const shouldFetchAnswers = (participants ?? 0) >= 5;
  const { data: surveyQuestions } = useGetSurveyQuestionsQuery(
    { SurveyId: numericSurveyId },
    { skip: !shouldFetchAnswers }
  );
  const { data: surveyAnswers, error: surveyAnswersError } = useGetSurveyAnswersQuery(
    { SurveyId: numericSurveyId, userId: userIdNumber },  
    { skip: !shouldFetchAnswers }
  );

  if (surveyAnswersError) {
    toast.error("Du är ej behörig till att se resultaten.");
    navigate("/login");
    return null;
  }
 
  const [sendSurveyResult, { isLoading: isSending }] = useSendSurveyResultMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [emailList, setEmailList] = useState<string[]>([]);
  const SurveyInformation = useGetSurveyInformationQuery({ SurveyId: numericSurveyId });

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
        SurveyTitle: SurveyInformation.data.title,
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
        <button className="px-4 py-2 text-white text-sm flex items-center hover:text-gray-900 group"
          onClick={() => {
            if (userRole === "admin") {
              navigate("/dashboard");
            } else {
              navigate("/");
            }
          }}
        >
          <IoArrowBack className="mr-2 text-2xl" />
          <span>Tillbaka</span>
        </button>
        <div className="flex-1 flex justify-end">
          <button
            className="mr-4 px-4 py-2 text-white bg-red-600 rounded flex items-center hover:bg-red-700"
            onClick={() => setIsModalOpen(true)}
          >
            <IoShareSocialOutline className="mr-2 text-2xl" />
            <span>Dela svar via e-post</span>
          </button>
        </div>
      </div>

      <div className="flex m-h-screen mr-2 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
        <div className="w-4/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto">
          <div className="flex justify-end items-center mt-2 ml-2 mb-4">
          <button
            onClick={async () => {
              const result = await saveAnswersAsExcel({ SurveyId: numericSurveyId });

              if ('data' in result && result.data) {
                const url = window.URL.createObjectURL(new Blob([result.data]));
                const link = document.createElement('a');
                link.href = url;
                link.download = `survey_${numericSurveyId}_answers.xlsx`;
                link.click();
                window.URL.revokeObjectURL(url);
              }
            }}
            className={`px-4 py-2 flex items-center border border-slate-300 rounded-lg text-sm text-gray-700 hover:bg-slate-200 ${
              !shouldFetchAnswers ? "opacity-50 cursor-not-allowed" : ""
            }`}
            disabled={!shouldFetchAnswers}
          >
            <IoCloudDownloadOutline className="mr-2" size={20} />
            <span>Ladda ner svaren</span>
          </button>

          </div>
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
                    <p>{participants} st</p>
                    <IoPeopleOutline size={42} />
                  </>
                )}
              </div>
            </div>
            {!shouldFetchAnswers ? (
              <div className="mt-6 text-center text-gray-800 text-xl font-semibold">
                För få svar, kom tillbaka senare.
              </div>
            ) : (
              surveyQuestions?.map((question: any, index: number) => (
                <Answers
                  key={index}
                  question={question}
                  answers={surveyAnswers?.filter((a: any) => a.question_id === question.id) || []}
                  index={index}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {isModalOpen && (
      <div className="fixed inset-0 bg-black/20 flex justify-center items-center z-50">
      <div className="bg-white pt-8 px-6 pb-6 rounded-xl shadow-lg w-full max-w-md relative flex flex-col items-center">
      <button onClick={() => setIsModalOpen(false)}
        className="absolute top-0 left-1 text-slate-600 hover:text-slate-700 text-2xl mt-1" title="Stäng">
        <IoClose  size={28}/>
      </button>

      <input
        type="email"
        placeholder="Skriv in e-postadress"
        value={emailInput}
        onChange={(e) => setEmailInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            addEmailToList();
          }
        }}
        className="border border-gray-300 rounded-md p-2 mt-4 mb-4 w-full focus:outline-none focus:ring-2 focus:ring-red-400"
      />

      <button onClick={addEmailToList}
        className="w-full bg-slate-600 hover:bg-slate-700 text-white py-2 rounded-md mb-4">
        Lägg till e-post
      </button>

      <div className="w-full mb-4 max-h-32 overflow-y-auto">
        {emailList.length > 0 ? (
          emailList.map((email, index) => (
            <div key={index} className="flex justify-between items-center text-sm text-gray-700 border-b py-1">
              {email}
              <button onClick={() => removeEmail(email)}
                className="text-red-600 text-xs ml-2 hover:underline">
                Ta bort
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm text-center">Ingen e-post tillagd ännu.</p>
        )}
      </div>

        <button onClick={handleSendSurvey}
          className="bg-red-600 hover:bg-red-700 text-white py-2 rounded-md w-full"
          disabled={isSending} >
          {isSending ? "Skickar..." : "Skicka"}
        </button>
      </div>
    </div>
  )}
    </>
  );
};

export default ResultPage;
