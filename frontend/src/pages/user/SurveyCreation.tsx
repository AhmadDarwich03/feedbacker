import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { DndContext, DragEndEvent, DragOverlay } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { QuestionCard } from "./components/QuestionCard";
import { QuestionTypeBox } from "./components/QuestionTypeBox";
import { EmptyDropZone, EndDropZone } from "./components/DropZones";
import SurveyHeader from "./components/SurveyCreationHeader";
import {
  useCheckOwnerQuery,
  useAddQuestionMutation, 
  useGetSurveyQuestionsQuery,
  useGetSurveyInformationQuery,
  useEditSurveyMutation,
  useUpdateQuestionPositionMutation,
  useDeleteQuestionMutation,
  useEditQuestionMutation
} from "../../store/api/userApiSlice";
import Cookies from "js-cookie";
import { toast } from "react-toastify";

type Question = {
  id: string;
  text: string;
  answerType: string;
  isNew?: boolean;
};

const QUESTION_TYPES = [
  { id: "freetext", label: "Fritext" },
  { id: "truefalse", label: "Ja/Nej" },
  { id: "trafficlight", label: "Trafikljus" },
  { id: "scale", label: "Skala 1-5" },
];

const SurveyCreation = () => {

  const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);

  const userId = Cookies.get("userId");
  const numericUserId = userId ? parseInt(userId, 10) : 0;
  const { data: ownerData, isLoading: isOwnerLoading } = useCheckOwnerQuery({ surveyId: numericSurveyId, userId: numericUserId });

  useEffect(() => {
    if (!isOwnerLoading && ownerData && ownerData.isOwner === false) {
      window.location.href = "/login";
    }
  }, [isOwnerLoading, ownerData]);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [draggingQuestion, setDraggingQuestion] = useState<Question | null>(null);
  const [addQuestion] = useAddQuestionMutation();
  const [originalQuestions, setOriginalQuestions] = useState<Question[]>([]);
  const [updateQuestionPosition] = useUpdateQuestionPositionMutation();
  const [deleteQuestion] = useDeleteQuestionMutation();
  const [editQuestion] = useEditQuestionMutation();

  const { data: fetchedQuestions} = useGetSurveyQuestionsQuery({ SurveyId: numericSurveyId});
  const { data: surveyInfo } = useGetSurveyInformationQuery({ SurveyId: numericSurveyId});
  const [editSurvey] = useEditSurveyMutation();

  const [surveyTitle, setSurveyTitle] = useState("");
  const [surveyDescription, setSurveyDescription] = useState("");

  const [lastSaved, setLastSaved] = useState<Date | null>(null);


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
      setOriginalQuestions(loadedQuestions);
    }
  }, [fetchedQuestions]);

  useEffect(() => {
    const interval = setInterval(() => {
      handleSaveAllQuestions(true);
    }, 60000);
  
    return () => clearInterval(interval);
  }, []);
  


  const hasChanges = () => {
    if (questions.length !== originalQuestions.length) return true;
    for (let i = 0; i < questions.length; i++) {
      if (
        questions[i].text !== originalQuestions[i].text ||
        questions[i].answerType !== originalQuestions[i].answerType
      ) {
        return true;
      }
    }
    return false;
  };
  

  const handleSaveAllQuestions = async (silent: boolean = false) => {
    try {
      for (const [index, question] of questions.entries()) {
        const position = index + 1;
        const original = originalQuestions.find((oq) => oq.id === question.id);
  
        if (question.isNew) {
          await addQuestion({
            SurveyId: numericSurveyId,
            QuestionText: question.text,
            AnswerType: question.answerType,
            Position: position,
          }).unwrap();
        } else {
          const positionChanged =
            originalQuestions.findIndex((q) => q.id === question.id) !== index;
          const textChanged = question.text !== original?.text;
  
          if (positionChanged) {
            await updateQuestionPosition({
              SurveyId: numericSurveyId,
              QuestionId: parseInt(question.id),
              Position: position,
            }).unwrap();
          }
  
          if (textChanged) {
            await editQuestion({
              QuestionId: parseInt(question.id),
              QuestionText: question.text,
            }).unwrap();
          }
        }
      }
  
      setQuestions((prev) => prev.map((q) => ({ ...q, isNew: false })));
      setOriginalQuestions([...questions]);
      setLastSaved(new Date());
  
      if (!silent) toast.success("Sparat formulär!");
    } catch (error) {
      if (!silent) toast.error("Ett fel har inträffat. Vänligen försök spara igen.");
    }
  };
  
  
  const handleDeleteQuestion = async (id: string) => {
    const isNew = questions.find((q) => q.id === id)?.isNew;
  
    if (!isNew) {
      try {
        await deleteQuestion({ QuestionId: parseInt(id) }).unwrap();
      } catch (error) {
        toast.error("Ett fel har inträffat. Vänligen försök radera igen.");

        return;
      }
    }
    setQuestions((prev) => prev.filter((q) => q.id !== id));

  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
  
    if (!over) {
      setDraggingQuestion(null);
      return;
    }
  
    const overId = over.id;
  
    if (active.data.current?.from === "questionType") {
      const newQuestion: Question = {
        id: Date.now().toString(),
        text: "Ny fråga",
        answerType: active.id as string,
        isNew: true,
      };
  
      let insertIndex: number;
      if (overId === "empty-dropzone") {
        insertIndex = 0;
      } else if (overId === "end-dropzone") {
        insertIndex = questions.length;
      } else {
        insertIndex = questions.findIndex((q) => q.id === overId);
      }

      const newQuestions = [...questions];
      newQuestions.splice(insertIndex, 0, newQuestion);
      setQuestions(newQuestions);
    } else {
      const oldIndex = questions.findIndex((q) => q.id === active.id);

      let newIndex: number;
      if (overId === "empty-dropzone") {
        newIndex = 0;
      } else if (overId === "end-dropzone") {
        newIndex = questions.length;
      } else {
        newIndex = questions.findIndex((q) => q.id === overId);
      }
  
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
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
      toast.error("Misslyckades att uppdatera formuläret.");
    }
  };

  return (
    <>
    <SurveyHeader surveyId={numericSurveyId} surveyName={surveyTitle} />
 
    <DndContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 p-4">

        <div className="w-1/4 p-4 border rounded-md bg-gray-100">
          <h2 className="text-xl mb-4">Frågetyper</h2>
          {QUESTION_TYPES.map((type) => (
            <QuestionTypeBox key={type.id} id={type.id} label={type.label} setDraggingQuestion={setDraggingQuestion} />
          ))}
        </div>
        <div className="w-3/4 p-4 border rounded-md bg-gray-50 h-[calc(100vh-5rem)] overflow-y-auto">
        {lastSaved && (
          <p className="text-xs text-gray-500 mb-2 ml-4 text-right">
            Senast autosparat: {lastSaved.toLocaleTimeString()}
          </p>
        )}
        <input
          type="text"
          value={surveyTitle}
          onChange={(e) => setSurveyTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSaveSurvey()}
          className="text-xl font-semibold border-b-2 border-gray-300 focus:border-red-500 outline-none w-full mb-2 px-1"
          title="Formulärtitel"
        />
        <textarea
          value={surveyDescription}
          onChange={(e) => setSurveyDescription(e.target.value)}
          title="Formulärbeskrivning"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSaveSurvey();
            }
          }}
          className="text-sm border-2 border-gray-300 focus:border-red-300 outline-none w-full mb-4 py-2 px-1 rounded-md resize-none"
          rows={4}
        />
        <h2 className="mb-2 text-lg">Antal frågor: {questions.length}</h2>

        <SortableContext items={questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
          {questions.length === 0 ? (
            <EmptyDropZone />
          ) : (
            <>
              {questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  onUpdate={handleUpdateText}
                  onDelete={handleDeleteQuestion}
                />
              ))}
            </>
          )}
        </SortableContext>
        {questions.length > 0 && <EndDropZone />}

        {hasChanges() && questions.length > 0 && (
          <button className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-600"
          onClick={() => handleSaveAllQuestions()}>
            Spara formuläret
          </button>
        )}
        </div>
      </div>
      <DragOverlay>
  {draggingQuestion ? (
    <div className="w-[400px] p-4 border rounded bg-white text-center text-base font-medium pointer-events-none opacity-80">
      {draggingQuestion.text}
    </div>
  ) : null}
</DragOverlay>

    </DndContext>
    </>
  );
}

export default SurveyCreation;