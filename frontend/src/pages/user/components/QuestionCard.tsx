import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { IoMove,IoCloseOutline  } from "react-icons/io5";
import { useRef } from "react";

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
  const { attributes, listeners, setNodeRef, transform, transition, setActivatorNodeRef } = useSortable({ id: question.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-4 mb-2 border rounded bg-white shadow-sm flex justify-between items-center gap-4"
    >
      <input
        value={question.text}
        onChange={(e) => onUpdate(question.id, e.target.value)}
        className="flex-1 border-b border-gray-300 focus:outline-none focus:border-red-500"
      />
      <span className="text-sm text-gray-500">{question.answerType}</span>
      <button
        onClick={() => onDelete(question.id)}
        className="text-red-500 hover:text-red-700"
      >
        <IoCloseOutline size={20} />
      </button>
      {/* Bara denna ikon är draggable */}
      <span
        ref={setActivatorNodeRef}
        {...listeners}
        {...attributes}
        className="cursor-grab text-gray-400 hover:text-gray-600"
        title="Dra för att flytta"
      >
        <IoMove size={20} />
      </span>
    </div>
  );
};
