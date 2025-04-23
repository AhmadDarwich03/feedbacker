import { IoCarSportSharp, IoHappyOutline  } from "react-icons/io5";

function AlreadyAnswered() {
  return (
    <>

      <div className="flex h-full w-full flex-col items-center justify-center flex-grow">
        <h1 className="text-6xl font-bold text-gray-800 flex items-center">
          Gud vad du är duktig! <IoCarSportSharp className="ml-4" />
        </h1>
        <p className="text-xl text-gray-600 flex items-center mt-4">
          Du behöver inte svara igen. <IoHappyOutline className="ml-2" />
        </p>
      </div>
    </>
  );
}

export default AlreadyAnswered;
