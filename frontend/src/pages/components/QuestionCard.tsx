const QuestionCard = ({
  question,
  handleAnswerSubmit,
}: {
  question: { id: number; text: string; answerType: string; answer: string | null; session?: boolean };
  handleAnswerSubmit: (id: number, answer: string) => void;
}) => {
  return (
    <div className="relative mt-2 p-4 bg-gray-100">
      <p>{question.text}</p>

      {question.answerType === "truefalse" ? (
        <div className="flex gap-4 mt-2">
          <button
            onClick={() => handleAnswerSubmit(question.id, "true")}
            className={`px-4 py-2 rounded-md ${
              question.answer === "true"
                ? "bg-green-600 text-white"
                : "bg-green-500 text-white hover:bg-green-600 opacity-60 hover:opacity-100"
            }`}
          >
            Ja
          </button>
          <button
            onClick={() => handleAnswerSubmit(question.id, "false")}
            className={`px-4 py-2 rounded-md ${
              question.answer === "false"
                ? "bg-red-600 text-white"
                : "bg-red-500 text-white hover:bg-red-600 opacity-60 hover:opacity-100"
            }`}
          >
            Nej
          </button>
        </div>
      ) : question.answerType === "trafficlight" ? (
        <div className="flex gap-4 mt-2">
          {["Röd", "Gul", "Grön"].map((color, index) => (
            <label key={color} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={["red", "yellow", "green"][index]}
                checked={question.answer === ["red", "yellow", "green"][index]}
                onChange={() => handleAnswerSubmit(question.id, ["red", "yellow", "green"][index])}
                className="hidden"
              />
              <span
                className={`px-4 py-2 rounded-md ${
                  ["red", "yellow", "green"][index] === "red"
                    ? "bg-red-500"
                    : ["red", "yellow", "green"][index] === "yellow"
                    ? "bg-yellow-500"
                    : "bg-green-500"
                } ${question.answer === ["red", "yellow", "green"][index] ? "opacity-100" : "opacity-60 hover:opacity-100"}`}
              >
                {color}
              </span>
            </label>
          ))}
        </div>
      ) : question.answerType === "freetext" ? (
        <div className="mt-2">
          <textarea
            value={question.answer || ""}
            onChange={(e) => handleAnswerSubmit(question.id, e.target.value)}
            className="w-9/10 p-2 border rounded-md"
            placeholder="Skriv ditt svar här..."
          />
        </div>
      ) : question.answerType === "scale" ? (
        <div className="flex gap-4 mt-2">
          {[1, 2, 3, 4, 5].map((num) => (
            <label key={num} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={num}
                checked={question.answer === num.toString()}
                onChange={() => handleAnswerSubmit(question.id, num.toString())}
                className="hidden"
              />
              <span
                className={`px-4 py-2 rounded-md ${
                  question.answer === num.toString()
                    ? "bg-red-600 text-white"
                    : "bg-red-500 text-white hover:bg-red-600 opacity-60 hover:opacity-100"
                }`}
              >
                {num}
              </span>
            </label>
          ))}
        </div>
      ) : null}
    </div>
  );
};

export default QuestionCard;