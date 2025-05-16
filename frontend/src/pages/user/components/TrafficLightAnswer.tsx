import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import CustomToolTip from "./CustomTooltip.tsx";
import { IoBarChartOutline, IoPieChartOutline  } from "react-icons/io5";

const TrafficLightAnswer = ({ answers }: any) => {
  const [isPie, setIsPie] = useState(false);

  const trafficCounts: Record<string, number> = {};
  answers.forEach((a: any) => {
    if (a.traffic_light_answer) {
      trafficCounts[a.traffic_light_answer] = (trafficCounts[a.traffic_light_answer] || 0) + 1;
    }
  });

  const trafficLabels: Record<string, string> = {
    green: "Grön",
    yellow: "Gul",
    red: "Röd",
  };

  const trafficData = Object.keys(trafficCounts).map((key) => ({
    name: trafficLabels[key] || key,
    value: trafficCounts[key],
    raw: key,
  }));

  if (trafficData.length === 0) return null;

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
        <PieChart width={300} height={250}>
          <Pie
            data={trafficData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
          >
            {trafficData.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.raw === "red"
                    ? "red"
                    : entry.raw === "yellow"
                    ? "gold"
                    : "green"
                }
              />
            ))}
          </Pie>
        </PieChart>
      ) : (
        <BarChart width={400} height={250} data={trafficData}>
          <XAxis dataKey="name" />
          <YAxis tickFormatter={(tick) => Number.isInteger(tick) ? tick : ''} />
          <Tooltip content={<CustomToolTip />} />
          <Bar dataKey="value">
            {trafficData.map((entry, i) => (
              <Cell
                key={i}
                fill={
                  entry.raw === "red"
                    ? "red"
                    : entry.raw === "yellow"
                    ? "gold"
                    : "green"
                }
              />
            ))}
          </Bar>
        </BarChart>
      )}
    </div>
    </>
  );
};

export default TrafficLightAnswer;
