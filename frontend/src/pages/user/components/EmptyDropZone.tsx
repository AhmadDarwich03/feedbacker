import { useDroppable } from "@dnd-kit/core";

export const EmptyDropZone = () => {
  const { setNodeRef, isOver } = useDroppable({
    id: "empty-dropzone",
  });

  return (
    <div
      ref={setNodeRef}
      className={`p-6 text-center text-gray-400 border-2 border-dashed rounded-md transition-colors duration-200 ${
        isOver ? "border-blue-400 bg-blue-50" : "border-gray-300"
      }`}
    >
      Släpp en fråga här
    </div>
  );
};
