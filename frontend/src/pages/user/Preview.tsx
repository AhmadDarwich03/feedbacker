import { useParams } from "react-router-dom";
import { useState } from "react";
import { useGetSurveyQuery } from "../../store/api/mainApiSlice";
import { useGetSurveyQuestionsQuery } from "../../store/api/userApiSlice";
import QuestionCard from "../../components/QuestionCard";
import { IoArrowBack } from "react-icons/io5";
import "react-toastify/dist/ReactToastify.css";


const Preview = () => {
  const { surveyId, surveyName } = useParams<{ surveyId: string; surveyName: string }>();
  const decodedSurveyName = decodeURIComponent(surveyName || "");
  const numericSurveyId = parseInt(surveyId || "0", 10);

  const { data: questions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
  const { data: surveyInfo, isLoading: isSurveyLoading, error: surveyError } = useGetSurveyQuery({ SurveyId: numericSurveyId });

  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [email, setEmail] = useState("");

  const handleAnswerSubmit = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };


  if (isSurveyLoading) return <div>Laddar...</div>;

  if (surveyError || (decodedSurveyName !== surveyInfo?.title)) {
    return <div>Ett fel har inträffat.</div>;
  }

  return (
    <>
    <div className="flex justify-start items-center mt-2 ml-2 mb-4">
      <button className="px-4 py-2 text-white text-sm flex items-center hover:text-gray-900 group" onClick={() => window.history.back()}>
        <IoArrowBack className="mr-2 text-2xl" />
        <span>Tillbaka</span>
      </button>
    </div>
    <div className="flex mr-2 mt-4 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
      <div className="w-3/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto">
        <h1 className="text-2xl font-bold mb-2">{surveyInfo?.title}</h1>
        <p className="text-sm text-gray-600 mb-4">{surveyInfo?.description}</p>
        {questions?.map((question: any, index: number) => (
          <QuestionCard
            key={question.id}
            question={{
              id: question.id,
              text: `${index + 1}. ${question.question}`,
              answerType: question.answer_type,
              answer: answers[question.id] || null,
            }}
            handleAnswerSubmit={handleAnswerSubmit}
          />
        ))}
        <form className="mt-4 p-4 w-9/10">
          <label className="block mb-2 text-sm font-medium text-gray-700">
            Vill du ha en kopia av dina svar?
          </label>
          <input
            type="email"
            className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-red-500"
            placeholder="E-post"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </form>
      </div>
    </div>
    </>
  );
};

export default Preview;
