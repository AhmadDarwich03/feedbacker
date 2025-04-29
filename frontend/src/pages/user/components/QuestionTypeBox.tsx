import { useDraggable } from "@dnd-kit/core";

interface Props {
  id: string;
  label: string;
  setDraggingQuestion: (q: any) => void;
}

export const QuestionTypeBox = ({ id, label, setDraggingQuestion }: Props) => {
  const { attributes, listeners, setNodeRef } = useDraggable({
    id,
    data: { from: "questionType" },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className="p-2 mb-2 border rounded cursor-move bg-white"
      onMouseDown={() => setDraggingQuestion({ id, text: label, answerType: id })}
    >
      {label}
    </div>
  );
};
