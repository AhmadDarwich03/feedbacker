import PieAnswer from "./TrueFalseAnswer";
import FreeTextAnswer from "./FreeTextAnswer";
import ScaleAnswer from "./ScaleAnswer";
import TrafficLightAnswer from "./TrafficLightAnswer";

const Answers = ({ question, answers, index }: any) => {
  return (
    <div className="p-4 py-4 border rounded-lg shadow-md bg-white mt-4">
      <h2 className="text-lg font-semibold">{index + 1}. {question.question}</h2>

      {question.answer_type === "truefalse" && <PieAnswer answers={answers} />}
      {question.answer_type === "freetext" && <FreeTextAnswer answers={answers} />}
      {question.answer_type === "scale" && <ScaleAnswer answers={answers} />}
      {question.answer_type === "trafficlight" && <TrafficLightAnswer answers={answers} />}
    </div>
  );
};

export default Answers;
