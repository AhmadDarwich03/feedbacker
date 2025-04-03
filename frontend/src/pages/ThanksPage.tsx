import { useEffect } from "react";
import { useParams } from "react-router";
import { IoHeart } from "react-icons/io5";
const ThanksPage = () => {

  return (
    <div className="flex justify-center items-start min-h-screen bg-gray-100">
        <div className="w-200 bg-white p-4 mt-8 rounded-lg mt-4 jsutify-center items-center flex flex-col shadow-md">
        <img
          src="/TV_logo_Horisontal_rod_RGB.png"
          alt="logo"
          className="w-80 mx-auto mb-8"
        />
        <hr className="w-full mt-2 border border-gray-300 mb-8"/>
            <IoHeart  className="text-8xl text-red-500 mb-8" />
            <p>Tack för ditt svar sötis!</p>
            
        </div>
    </div>
  )
};


export default ThanksPage;
