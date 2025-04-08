import { PieChart, Pie, Cell } from "recharts";

interface PieAnswerProps {
  answers: any[];
}

const PieAnswer = ({ answers }: PieAnswerProps) => {
  const trueCount = answers.filter(
    (a) => a.answer_type === "truefalse" && a.yes_no_answer === true
  ).length;

  const falseCount = answers.filter(
    (a) => a.answer_type === "truefalse" && a.yes_no_answer === false
  ).length;

  const pieData = [
    { name: "Sant", value: trueCount },
    { name: "Falskt", value: falseCount },
  ];

  const COLORS = ["oklch(64.8% 0.2 131.684)", "oklch(57.7% 0.245 27.325)"];

  return (
    <div className="w-full flex justify-center items-center mt-4">
      <PieChart width={200} height={200}>
        <Pie
          data={pieData}
          cx="50%"
          cy="50%"
          outerRadius={80}
          dataKey="value"
          label
        >
          {pieData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
      </PieChart>
    </div>
  );
};

export default PieAnswer;
