interface FreeTextAnswerProps {
  answers: any[];
}

const FreeTextAnswer = ({ answers }: FreeTextAnswerProps) => {
  const freetextAnswers = answers.filter(
    (a) => a.answer_type === "freetext"
  );

  if (freetextAnswers.length === 0) return null;

  return (
    <div className="mt-4 max-h-64 overflow-y-auto rounded border">
      <ul className="divide-y divide-gray-200">
        {freetextAnswers.map((a, i) => (
          <li
            key={i}
            className={`${i % 2 === 0 ? "bg-white" : "bg-gray-100"} p-2 text-gray-800`}
          >
            {a.text_answer}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FreeTextAnswer;
