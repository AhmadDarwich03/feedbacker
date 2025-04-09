import { DndContext, useDraggable } from "@dnd-kit/core";
import { useState } from "react";
import { CSS } from "@dnd-kit/utilities";

interface QuestionContainerProps {
  setLocalQuestions: React.Dispatch<React.SetStateAction<{ id: number; text: string; answerType: string; answer: string | null }[]>>;
}

const QuestionContainer = ({ setLocalQuestions }: QuestionContainerProps) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const questionTypes = [
    { id: "freetext", label: "Fritext" },
    { id: "truefalse", label: "Ja/Nej" },
    { id: "trafficlight", label: "Trafikljus" },
    { id: "scale", label: "1-5" },
  ];

  const DraggableQuestionType = ({ id, label }: { id: string; label: string }) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
    const isDragging = draggingId === id;

    const style = {
      transform: CSS.Transform.toString(transform),
      transition: "transform 100ms ease",
    };

    return (
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        style={style}
        className={`p-4 border rounded-md shadow-sm mb-4 cursor-pointer transition-transform duration-200 ${
          isDragging ? "bg-fuchsia-50 scale-105 shadow-md" : "bg-white"
        }`}
      >
        {label}
      </div>
    );
  };

  const handleDragStart = (event: any) => {
    setDraggingId(event.active.id);
  };

  const handleDragEnd = (event: any) => {
    const { active } = event;
    setDraggingId(null);

    const newQuestion = {
      id: Date.now(),
      text: "Frågetext",
      answerType: active.id,
      answer: null,
    };
    setLocalQuestions((prev) => [...prev, newQuestion]);
  };

  return (
    <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="w-1/5 p-4 border rounded-lg shadow-md justify-center text-center bg-slate-50">
        <h3 className="mb-4 text-xl">Frågetyper</h3>
        {questionTypes.map((type) => (
          <DraggableQuestionType key={type.id} id={type.id} label={type.label} />
        ))}
      </div>
    </DndContext>
  );
};

export default QuestionContainer;
