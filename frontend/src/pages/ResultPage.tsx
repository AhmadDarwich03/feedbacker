import { IoArrowBack, IoPeopleOutline  } from "react-icons/io5";
import { useGetParticipantsQuery } from "../store/api/userApiSlice";
import { useParams } from "react-router-dom";
const ResultPage = () => {
   const { surveyId } = useParams<{ surveyId: string }>();
  const numericSurveyId = parseInt(surveyId || "0", 10);
  const { data: participants, isLoading, isError } = useGetParticipantsQuery({ SurveyId: numericSurveyId });
  console.log(participants);

  return (
    <>
    <div className="flex justify-start items-center mt-2 ml-2 mb-4">
      <button className="px-4 py-2 text-white text-sm flex items-center hover:text-gray-900 group" onClick={() => window.history.back()}>
      <IoArrowBack className="mr-2 text-2xl" />
      <span>Tillbaka</span>
      </button>
    </div>
    <div className="flex m-h-screen mr-2 ml-2 gap-4 rounded-lg justify-center items-center overflow-auto">
      <div className="w-4/5 p-4 border rounded-lg shadow-md h-full bg-slate-100 overflow-auto">
        <h1 className="text-2xl font-bold mb-2">Result</h1>
        <p className="text-sm text-gray-600 mb-4">bajs</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="p-8 py-12 border rounded-lg shadow-md bg-white">
          <h2 className="text-lg font-semibold">Antal</h2>
          <div className="flex items-center justify-between mt-4 text-3xl">
            {isLoading ? (
              <p>Laddar...</p>
            ) : isError ? (
              <p>Fel</p>
            ) : (
              <>
                <p>{participants?.count || 0} st</p>
                <IoPeopleOutline size={42} />
              </>
            )}
          </div>
        </div>
        <div className="p-4 py-12 border rounded-lg shadow-md bg-white">
          <h2 className="text-lg font-semibold">Box 2</h2>
          <p className="text-sm text-gray-600">Content for the second box.</p>
        </div>
      </div>
      <div className="p-4 py-12 border rounded-lg shadow-md bg-white mt-4">
          <h2 className="text-lg font-semibold">Box 2</h2>
          <p className="text-sm text-gray-600">Content for the second box.</p>
      </div>
      <div className="p-4 py-12 border rounded-lg shadow-md bg-white mt-4">
          <h2 className="text-lg font-semibold">Box 2</h2>
          <p className="text-sm text-gray-600">Content for the second box.</p>
      </div>
      <div className="p-4 py-12 border rounded-lg shadow-md bg-white mt-4">
          <h2 className="text-lg font-semibold">Box 2</h2>
          <p className="text-sm text-gray-600">Content for the second box.</p>
      </div>
      </div>
    </div>
    </>
  );
};

export default ResultPage;

