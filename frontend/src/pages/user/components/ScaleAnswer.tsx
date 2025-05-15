import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell} from "recharts";
import CustomTooltip from "./CustomTooltip";
import { useState } from "react";
import { IoBarChartOutline, IoPieChartOutline } from "react-icons/io5";

const ScaleAnswer = ({ answers }: any) => {
  const [isPie, setIsPie] = useState(false);

  const scaleCounts: Record<string, number> = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
  answers
    .filter((a: any) => a.answer_type === "scale")
    .forEach((a: any) => {
      const number_answer = a.scale_answer;
      if (number_answer >= 1 && number_answer <= 5) {
        scaleCounts[number_answer] = (scaleCounts[number_answer]) + 1;
      }
    });

  const data = Object.entries(scaleCounts).map(([key, value]) => ({
    name: key,
    value,
  }));

  const color: Record<string, string> = {
    "1": "oklch(57.7% 0.245 27.325)",
    "2": "oklch(64.8% 0.2 131.684)",
    "3": "oklch(54.6% 0.245 262.881)",
    "4": "oklch(68.1% 0.162 75.834)",
    "5": "oklch(62.7% 0.265 303.9)",
  };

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

      <div className="w-full flex flex-col items-center mt-4">
        {isPie ? (
          <>
            <PieChart width={300} height={250}>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ value }) => value}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={color[entry.name]} />
                ))}
              </Pie>
            </PieChart>
          </>
        ) : (
          <BarChart width={400} height={250} data={data}>
            <XAxis dataKey="name" />
            <YAxis tickFormatter={(tick) => (Number.isInteger(tick) ? tick : "")} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value">
              {data.map((entry, i) => (
                <Cell key={i} fill={color[entry.name]} />
              ))}
            </Bar>
          </BarChart>
        )}

        <div className="mt-4 flex gap-4 flex-wrap justify-center text-sm text-gray-800">
          {data.map(({ name }) => (
            <div key={name} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-sm"
                style={{ backgroundColor: color[name] }}
              />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ScaleAnswer;
