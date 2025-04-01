import { Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./navbar";

function App() {
  const location = useLocation();
  const hideSidebar = location.pathname === "/login" ||
                      location.pathname === "/register" ||
                      location.pathname === "/error404" ||
                      location.pathname.startsWith("/reset-password") ||
                      location.pathname.startsWith("/answer-survey") ||
                      location.pathname.startsWith("/survey") ||
                      location.pathname === "/forgot-password";

  const isSurveyPage = location.pathname.startsWith("/survey");

  const mainClass = hideSidebar ? "w-full" : "flex-1";
  const mainStyle = isSurveyPage
    ? {
        background: `linear-gradient(to bottom, #2e85ff, #6998ff, #8fabff, #aebfff, #cbd4ff, #e5e9ff)`,
      }
    : {};
                      

  return (
    <>
      <ToastContainer />
      <div className="flex h-screen w-full">
        {!hideSidebar && <Sidebar />}
        <main className={mainClass} style={mainStyle}>
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default App;