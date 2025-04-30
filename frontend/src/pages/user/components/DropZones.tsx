import { useDroppable } from "@dnd-kit/core";
import { IoAddOutline } from "react-icons/io5";

export const EmptyDropZone = () => {
  const { setNodeRef, isOver } = useDroppable({ id: "empty-dropzone"});

  return (
    <div ref={setNodeRef}
      className={`p-6 text-center text-gray-400 border-2 border-dashed rounded-md transition-colors duration-200 ${
        isOver ?  "border-lime-400 bg-lime-50" : "border-gray-300"
      }`}>
      Släpp din första fråga här!
    </div>
  );
};

export const EndDropZone = () => {
  const { setNodeRef, isOver } = useDroppable({ id: "end-dropzone"});

  return (
    <div ref={setNodeRef}
      className={`h-16 border-2 border-dashed rounded-md flex items-center justify-center text-gray-400 transition-colors duration-200 ${
        isOver ? "border-lime-400 bg-lime-50" : "border-transparent"
      }`}>
      <IoAddOutline size={48} />
    </div>
  );
};