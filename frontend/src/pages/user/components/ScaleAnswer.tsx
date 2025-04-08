import { BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import CustomTooltip from "./CustomTooltip";
interface ScaleAnswerProps {
  answers: any[];
}

const ScaleAnswer = ({ answers }: ScaleAnswerProps) => {
  const scaleAnswers = answers.filter(
    (a) => a.answer_type === "scale"
  );

  const scaleCounts: Record<string, number> = {};
  scaleAnswers.forEach((a) => {
    const val = a.scale_answer;
    if (typeof val === "number") {
      scaleCounts[val] = (scaleCounts[val] || 0) + 1;
    }
  });

  const data = Object.entries(scaleCounts).map(([key, value]) => ({
    name: key,
    value,
  }));

  if (data.length === 0) return null;

  return (
    <div className="w-full flex justify-center items-center mt-4">
      <BarChart width={400} height={200} data={data}>
        <XAxis dataKey="name" />
        <YAxis tickFormatter={(tick) => Number.isInteger(tick) ? tick : ''} />
        <Tooltip itemStyle={{ color: "#000" }} content={<CustomTooltip />} />
        <Bar dataKey="value" fill="oklch(57.7% 0.245 27.325)" />
      </BarChart>
    </div>
  );
};

export default ScaleAnswer;
