import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import CustomTooltip from "./CustomTooltip";
interface TrafficLightAnswerProps {
  answers: any[];
}

const TrafficLightAnswer = ({ answers }: TrafficLightAnswerProps) => {
  const trafficAnswers = answers.filter(
    (a) => a.answer_type === "trafficlight"
  );

  const trafficCounts: Record<string, number> = {};
  trafficAnswers.forEach((a) => {
    const val = a.traffic_light_answer;
    if (val) {
      trafficCounts[val] = (trafficCounts[val] || 0) + 1;
    }
  });

  const trafficLabels: Record<string, string> = {
    red: "Röd",
    yellow: "Gul",
    green: "Grön",
  };

  const trafficData = Object.keys(trafficCounts).map((key) => ({
    name: trafficLabels[key] || key,
    value: trafficCounts[key],
  }));

  if (trafficData.length === 0) return null;

  return (
    <div className="w-full flex justify-center items-center mt-4">
      <BarChart width={400} height={200} data={trafficData}>
        <XAxis dataKey="name" />
        <YAxis tickFormatter={(tick) => Math.round(tick).toString()} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="value">
          {trafficData.map((entry, i) => (
            <Cell
              key={`cell-${i}`}
              fill={
                entry.name === "Röd" ? "oklch(57.7% 0.245 27.325)" : entry.name === "Gul" ? "oklch(85.2% 0.199 91.936)" : "oklch(64.8% 0.2 131.684)"
              }
            />
          ))}
        </Bar>
      </BarChart>
    </div>
  );
};

export default TrafficLightAnswer;
