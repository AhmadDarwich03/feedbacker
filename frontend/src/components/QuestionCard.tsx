const QuestionCard = ({
  question,
  handleAnswerSubmit,
}: {
  question: { id: number; text: string; answerType: string; answer: string | null; session?: boolean };
  handleAnswerSubmit: (id: number, answer: string) => void;
}) => {
  return (
    <div className="relative mt-2 p-4 bg-gray-100">
      <p className="text-xl sm:text-lg font-medium break-words">{question.text}</p>

      {question.answerType === "truefalse" ? (
        <div className="flex flex-wrap gap-4 mt-2">
          <button
            onClick={() => handleAnswerSubmit(question.id, "true")}
            className={`px-6 py-4 sm:px-4 sm:py-2 rounded-md ${
              question.answer === "true"
                ? "bg-green-600 text-white"
                : "bg-green-600 text-white hover:bg-green-600 opacity-60 hover:opacity-100"
            }`}
          >
            JA
          </button>
          <button
            onClick={() => handleAnswerSubmit(question.id, "false")}
            className={`px-6 py-4 sm:px-4 sm:py-2 rounded-md ${
              question.answer === "false"
                ? "bg-red-600 text-white"
                : "bg-red-600 text-white hover:bg-red-600 opacity-60 hover:opacity-100"
            }`}
          >
            NEJ
          </button>
        </div>
      ) : question.answerType === "trafficlight" ? (
        <div className="flex flex-wrap gap-4 mt-2">
          {["RÖD", "GUL", "GRÖN"].map((color, index) => (
            <label key={color} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value={["red", "yellow", "green"][index]}
                checked={question.answer === ["red", "yellow", "green"][index]}
                onChange={() => handleAnswerSubmit(question.id, ["red", "yellow", "green"][index])}
                className="hidden"
              />
              <span
                className={`px-6 py-4 sm:px-4 sm:py-2 rounded-md text-white ${
                  ["red", "yellow", "green"][index] === "red"
                    ? "bg-red-600"
                    : ["red", "yellow", "green"][index] === "yellow"
                    ? "bg-yellow-500"
                    : "bg-green-600"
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
            className="w-full p-4 sm:p-2 text-lg sm:text-base border rounded-md"
            placeholder="Skriv ditt svar här..."
          />
        </div>
      ) : question.answerType === "scale" ? (
        <div className="flex flex-wrap gap-2 mt-2">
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
                className={`px-5 py-3 sm:px-4 sm:py-2 rounded-md ${
                  question.answer === num.toString()
                    ? "bg-red-600 text-white"
                    : "bg-red-600 text-white hover:bg-red-600 opacity-60 hover:opacity-100"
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