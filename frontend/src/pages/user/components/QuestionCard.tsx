import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IoMove, IoCloseOutline } from "react-icons/io5";

interface Props {
  question: {
    id: string;
    text: string;
    answerType: string;
  };
  onUpdate: (id: string, newText: string) => void;
  onDelete: (id: string) => void;
}

export const QuestionCard = ({ question, onUpdate, onDelete }: Props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    setActivatorNodeRef,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}
      className="p-4 mb-2 border rounded bg-white shadow-sm relative flex flex-col">
      <div className="flex justify-end">
        <span
          ref={setActivatorNodeRef}
          {...listeners}
          {...attributes}
          className="cursor-grab text-gray-400 hover:text-gray-600"
          title="Dra för att flytta">
          <IoMove size={20} />
        </span>
      </div>

      <div className="flex-1 pr-10">
      <input value={question.text}
        onChange={(e) => onUpdate(question.id, e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            (e.target as HTMLInputElement).blur();
          }
        }}
        className="w-full border-b border-gray-300 focus:outline-none focus:border-red-500 mb-2"/>

        {question.answerType === "truefalse" && (
          <div className="flex gap-4 mt-2">
            <span className="px-4 py-2 rounded-md bg-green-500 text-white opacity-60">Ja</span>
            <span className="px-4 py-2 rounded-md bg-red-500 text-white opacity-60">Nej</span>
          </div>
        )}
        {question.answerType === "trafficlight" && (
          <div className="flex gap-4 mt-2">
            <span className="px-4 py-2 rounded-md bg-red-500 text-white opacity-60">Röd</span>
            <span className="px-4 py-2 rounded-md bg-yellow-400 text-white opacity-60">Gul</span>
            <span className="px-4 py-2 rounded-md bg-green-500 text-white opacity-60">Grön</span>
          </div>
        )}
        {question.answerType === "scale" && (
          <div className="flex gap-2 mt-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n}
                className="px-3 py-1 rounded-md bg-red-500 text-white opacity-60">
                {n}
              </span>
            ))}
          </div>
        )}
        {question.answerType === "freetext" && (
          <textarea disabled placeholder="Fritextsvar..."
            className="mt-2 w-full p-2 border rounded-md opacity-60 text-sm text-gray-500"/>
        )}
      </div>
      <div className="flex justify-end mt-2">
        <button onClick={() => onDelete(question.id)}
          className="text-red-500 hover:text-red-700">
          <IoCloseOutline size={20} />
        </button>
      </div>
    </div>
  );
};
