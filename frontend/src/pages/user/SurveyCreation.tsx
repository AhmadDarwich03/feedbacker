import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { DndContext, DragEndEvent, DragOverlay } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { QuestionCard } from "./components/QuestionCard";
import { QuestionTypeBox } from "./components/QuestionTypeBox";
import { EmptyDropZone } from "./components/EmptyDropZone";
import SurveyHeader from "./components/SurveyCreationHeader";
import { useAddQuestionMutation, useGetSurveyQuestionsQuery, useGetSurveyInformationQuery, useEditSurveyMutation } from "../../store/api/userApiSlice";
import { toast } from "react-toastify";

type Question = {
  id: string;
  text: string;
  answerType: string;

};

const QUESTION_TYPES = [
  { id: "freetext", label: "Fritext" },
  { id: "truefalse", label: "Ja/Nej" },
  { id: "trafficlight", label: "Trafikljus" },
  { id: "scale", label: "Skala 1-5" },
];

export default function SurveyBuilder() {

  const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [draggingQuestion, setDraggingQuestion] = useState<Question | null>(null);
  const [addQuestion] = useAddQuestionMutation();

  const { data: fetchedQuestions} = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId});
  const { data: surveyInfo } = useGetSurveyInformationQuery({ SurveyId: numericSurveyId});
  const [editSurvey] = useEditSurveyMutation();

  const [surveyTitle, setSurveyTitle] = useState("");
  const [surveyDescription, setSurveyDescription] = useState("");

  useEffect(() => {
    if (surveyInfo) {
      setSurveyTitle(surveyInfo.title);
      setSurveyDescription(surveyInfo.description);
    }
  }, [surveyInfo]);

  useEffect(() => {
    if (fetchedQuestions) {
      const loadedQuestions = fetchedQuestions.map((q: any) => ({
        id: q.id.toString(),
        text: q.question,
        answerType: q.answer_type,
      }));
  
      setQuestions(loadedQuestions);
    }
  }, [fetchedQuestions])

  const handleSaveAllQuestions = async () => {
    try {
      for (const [index, question] of questions.entries()) {
        await addQuestion({
          SurveyId: numericSurveyId,
          QuestionText: question.text,
          AnswerType: question.answerType,
          Position: index + 1
        }).unwrap();
      }
      console.log("Alla frågor sparade!");
    } catch (error) {
      console.error("Fel vid sparande:", error);
    }
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
  
    if (!over) {
      setDraggingQuestion(null);
      return;
    }
  
    if (active.data.current?.from === "questionType") {
      const newQuestion: Question = {
        id: Date.now().toString(),
        text: "Ny fråga",
        answerType: active.id as string,
      };
  
      const overIndex =
        over.id === "empty-dropzone"
          ? 0
          : questions.findIndex((q) => q.id === over.id);
  
      const newQuestions = [...questions];
      if (overIndex >= 0) {
        newQuestions.splice(overIndex, 0, newQuestion);
      } else {
        newQuestions.push(newQuestion);
      }
  
      setQuestions(newQuestions);
    } else {
      const oldIndex = questions.findIndex((q) => q.id === active.id);
      const newIndex =
        over.id === "empty-dropzone"
          ? 0
          : questions.findIndex((q) => q.id === over.id);
  
      if (oldIndex !== -1 && newIndex !== -1) {
        setQuestions((prev) => arrayMove(prev, oldIndex, newIndex));
      }
    }
  
    setDraggingQuestion(null);
  };
  
  
  const handleUpdateText = (id: string, newText: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, text: newText } : q))
    );
  };
  
  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const handleSaveSurvey = async () => {
    try {
      await editSurvey({
        SurveyId: numericSurveyId,
        SurveyName: surveyTitle,
        SurveyDescription: surveyDescription
      }).unwrap();

      const activeElement = document.activeElement as HTMLElement;
      if (activeElement) activeElement.blur();

      toast.success("Formuläret uppdaterat!");
    } catch (error) {
      console.error("Misslyckades att uppdatera formuläret:", error);
      toast.error("Misslyckades att uppdatera formuläret.");
    }
  };
  
  return (
    <>
    <SurveyHeader surveyId={numericSurveyId} surveyName={surveyTitle} />
        <input
          type="text"
          value={surveyTitle}
          onChange={(e) => setSurveyTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSaveSurvey()}
          className="text-xl font-semibold border-b-2 border-gray-300 focus:border-red-500 outline-none w-full"
        />
        <input
          type="text"
          value={surveyDescription}
          onChange={(e) => setSurveyDescription(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSaveSurvey()}
          className="text-sm border-b-2 border-gray-300 focus:border-red-500 outline-none w-full"
        />
    <DndContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 p-4">
        {/* Vänsterkolumn */}
        <div className="w-1/4 p-4 border rounded-md bg-gray-100">
          <h2 className="text-xl mb-4">Frågetyper</h2>
          {QUESTION_TYPES.map((type) => (
            <QuestionTypeBox key={type.id} id={type.id} label={type.label} setDraggingQuestion={setDraggingQuestion} />
          ))}
        </div>

        {/* Högerkolumn */}
        <div className="w-3/4 p-4 border rounded-md bg-gray-50 min-h-[500px]">
          <h2 className="text-xl mb-4">Formulärfrågor</h2>

          <SortableContext
  items={questions.map((q) => q.id)}
  strategy={verticalListSortingStrategy}
>
{questions.length === 0 ? (
  <EmptyDropZone />
) : (
  questions.map((q) => (
    <QuestionCard
      key={q.id}
      question={q}
      onUpdate={handleUpdateText}
      onDelete={handleDeleteQuestion}
    />
  ))
)}  
</SortableContext>
{questions.length > 0 && (
  <button
    onClick={handleSaveAllQuestions}
    className="mt-4 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
  >
    Spara formuläret
  </button>
)}

        </div>
      </div>

      <DragOverlay>
        {draggingQuestion ? (
          <div className="p-2 border bg-white rounded shadow-md">
            {draggingQuestion.text}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
    </>
  );
}
