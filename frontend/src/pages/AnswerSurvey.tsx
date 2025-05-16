import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {useCheckAnswersQuery } from "../store/api/mainApiSlice";
import { useGetSurveyInformationQuery } from "../store/api/userApiSlice";
import { useGetSurveyQuestionsQuery } from "../store/api/userApiSlice";
import { useAnswerSurveyMutation } from "../store/api/mainApiSlice";
import QuestionCard from "../components/QuestionCard";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Spinner from "../components/Spinner";

const AnswerSurvey = () => {
  const { surveyId, surveyName, anonId } = useParams<{ surveyId: string; surveyName: string; anonId: string }>();
  const navigate = useNavigate();

  if (!anonId) {
    navigate("/error404");
    return null;
  }

  const numericSurveyId = parseInt(surveyId || "0", 10);
  const { data: anonExists, isLoading: isCheckingAnon } = useCheckAnswersQuery({ anonId });

  useEffect(() => {
    if (!isCheckingAnon && anonExists) {
      navigate("/already-answered");
    }
  }, [isCheckingAnon, anonExists, navigate]);

  const { data: questions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
  const { data: surveyInfo, isLoading: isSurveyLoading, error: surveyError } = useGetSurveyInformationQuery({ SurveyId: numericSurveyId });

  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [submitAnswers, { isLoading }] = useAnswerSurveyMutation();
  const [email, setEmail] = useState("");

  const handleAnswerSubmit = (questionId: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const allAnswered = questions && questions.length > 0 && questions.every((q: any) => answers[q.id] && answers[q.id].trim() !== "");

  const handleSubmitAnswers = async () => {
    if (!questions) return;

    const unanswered = questions.filter((q: any) => !answers[q.id] || answers[q.id].trim() === "");
    if (unanswered.length > 0) {
      toast.error("Vänligen svara på alla frågor.");
      return;
    }

    try {
      const submission = {
        anonId,
        SurveyId: numericSurveyId,
        Answers: questions.map((q: any) => {
          const answer = answers[q.id];
          return {
            QuestionId: q.id,
            Answer: answer,
            AnswerType: q.answer_type,
          };
        }),
        Email: email || undefined,
      };

      await submitAnswers(submission);
      navigate("/thankyou");
    } catch (err) {
      toast.error("Något gick fel.");
    }
  };

  if (isSurveyLoading || isCheckingAnon) return <div>Laddar...</div>;

  if (surveyError || (surveyName !== surveyInfo?.title)) {
    return <div>Ett fel har inträffat.</div>;
  }

  return (
    <div className="flex flex-col md:flex-row mr-2 mt-4 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
      <div className="w-full md:w-3/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto">
      <h1 className="text-3xl md:text-2xl font-bold mb-2 break-words">{surveyInfo?.title}</h1>
      <p className="text-sm text-gray-600 mb-4 break-words">{surveyInfo?.description}</p>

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
        <form className="mt-4 p-4 w-full">
          <label className="block mb-2 text-xl font-medium md:text-lg md:font-medium">
            Vill du ha en kopia av dina svar?
          </label>
          <input
            type="email"
            className="mt-1 block w-full p-4 md:p-2 text-lg md:text-base border border-gray-300 rounded-md focus:outline-none focus:ring focus:ring-red-500"
            placeholder="E-post"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </form>

        <button onClick={handleSubmitAnswers}
          className="mt-8 w-full md:w-auto py-4 md:px-4 md:py-2 bg-red-600 text-white md:text-lg text-xl rounded-md hover:bg-red-700 disabled:opacity-50"
          disabled={isLoading || !allAnswered}>
          Skicka in svar
          {isLoading && <Spinner className="ms-2" />}
        </button>
      </div>
    </div>
  );
};

export default AnswerSurvey;
