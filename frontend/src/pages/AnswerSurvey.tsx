import { useParams } from "react-router-dom";
import {useGetSurveyQuery} from "../store/api/mainApiSlice";
import {useGetSurveyQuestionsQuery} from "../store/api/userApiSlice";
import QuestionCard from "./components/QuestionCard";

const AnswerSurvey = () => {
  const { surveyId, surveyName } = useParams<{ surveyId: string; surveyName: string }>();
  console.log("Survey ID:", surveyId, "Survey Name:", surveyName);
  const numericSurveyId = parseInt(surveyId || "0", 10);
  console.log("Numeric Survey ID:", numericSurveyId);
  const { data: questions } = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId });
  const { data: surveyInfo, isLoading: isSurveyLoading, error: surveyError } = useGetSurveyQuery({ SurveyId: numericSurveyId });
  console.log("Survey Info:", surveyInfo);

  if (isSurveyLoading) {
    return <div>Loading survey information...</div>;
  }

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
              answer: null,
            }}
            handleAnswerSubmit={() => {}}
          />
        ))}
        <button className="mt-8 ml-4 px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600">
        skicka in svar
      </button>
      </div>
    </div>
  );
};

export default AnswerSurvey;

