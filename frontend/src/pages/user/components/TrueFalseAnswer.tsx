import { useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { IoBarChartOutline, IoPieChartOutline } from "react-icons/io5";
import CostumToolTip from "./CustomTooltip";

interface PieAnswerProps {
  answers: any[];
}

const PieAnswer = ({ answers }: PieAnswerProps) => {
  const [isPie, setIsPie] = useState(false);

  const trueCount = answers.filter(
    (a) => a.answer_type === "truefalse" && a.yes_no_answer === true
  ).length;

  const falseCount = answers.filter(
    (a) => a.answer_type === "truefalse" && a.yes_no_answer === false
  ).length;

  const pieData = [
    { name: "Ja", value: trueCount },
    { name: "Nej", value: falseCount },
  ];

  const COLORS = ["green", "red"];

  if (pieData.every((item) => item.value === 0)) return null;

  return (
    <>
      <div className="flex gap-2 mb-8 justify-end">
      <span className="text-sm"><IoBarChartOutline size={20} /></span>
      <button onClick={() => setIsPie(!isPie)}
        className={`w-12 h-6 flex items-center bg-gray-500 rounded-full p-1 transition-colors duration-300 bg-gray-500`} title="Byt diagramtyp">
        <div className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ${isPie ? 'translate-x-6' : ''}`}/>
      </button>
      <span className="text-sm"><IoPieChartOutline size={20} /></span>
    </div>

      <div className="w-full flex justify-center items-center mt-4">
        {isPie ? (
          <PieChart width={250} height={250}>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="value"
              label
            >
              {pieData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        ) : (
          <BarChart width={300} height={250} data={pieData}>
            <XAxis dataKey="name" />
            <YAxis tickFormatter={(tick) => (Number.isInteger(tick) ? tick : "")} />
            <Tooltip content={<CostumToolTip />} />
            <Bar dataKey="value">
              {pieData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.name === "Nej" ? "red" : "green"}
                />
              ))}
            </Bar>
          </BarChart>
        )}
      </div>
    </>
  );
};

export default PieAnswer;
