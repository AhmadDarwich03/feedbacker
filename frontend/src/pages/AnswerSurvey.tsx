import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useGetSurveyQuery } from "../store/api/mainApiSlice";
import { useGetSurveyQuestionsQuery } from "../store/api/userApiSlice";
import { useAnswerSurveyMutation } from "../store/api/mainApiSlice";
import QuestionCard from "./components/QuestionCard";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AnswerSurvey = () => {
  const { surveyId, surveyName } = useParams<{ surveyId: string; surveyName: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);
  const navigate = useNavigate();

  const { data: questions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
  const { data: surveyInfo, isLoading: isSurveyLoading, error: surveyError } = useGetSurveyQuery({ SurveyId: numericSurveyId });

  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [submitAnswers] = useAnswerSurveyMutation();

  const handleAnswerSubmit = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmitAnswers = async () => {
    if (!questions) return;

    try {
      for (const [questionId, answer] of Object.entries(answers)) {
        const parsedId = parseInt(questionId, 10);
        const answerType = questions.find((q: any) => q.id === parsedId)?.answer_type;

        await submitAnswers({
          QuestionId: parsedId,
          SurveyId: numericSurveyId,
          Answer: answer,
          AnswerType: answerType,
        });
      }
    navigate("/thankyou");
    } catch (err) {
      toast.error("Något gick fel.");
    }
  };

  if (isSurveyLoading) return <div>Loading survey information...</div>;

  if (surveyError || (surveyName !== surveyInfo?.title)) {
    return <div>Error loading survey information. Please try again later.</div>;
  }

  return (
    <div className="flex h-full mr-2 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
      <div className="w-3/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto mt-8">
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

        <button onClick={handleSubmitAnswers} className="mt-8 ml-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">
          Skicka in svar
        </button>
      </div>
    </div>
  );
};

export default AnswerSurvey;
