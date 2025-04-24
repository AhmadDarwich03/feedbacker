import { Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./navbar";
import AdminSidebar from "./AdminNavbar";

function App() {
  const location = useLocation();
  const pathname = location.pathname;
  const adminPaths = ["/dashboard", "/users"];

  const isAdminRoute = adminPaths.includes(pathname) || pathname.startsWith("/admin");
  
  const hideSidebar = location.pathname === "/login" ||
                      location.pathname === "/register" ||
                      location.pathname === "/error404" ||
                      location.pathname === "/already-answered" ||
                      location.pathname.startsWith("/verify") ||
                      location.pathname.startsWith("/verified") ||
                      location.pathname.startsWith("/reset-password") ||
                      location.pathname.startsWith("/answer-survey") ||
                      location.pathname.startsWith("/survey/") ||
                      location.pathname.startsWith("/result/") ||
                      location.pathname.startsWith("/preview/") ||
                      location.pathname === "/thankyou" ||
                      location.pathname === "/forgot-password";

  const isSurveyPage = location.pathname.startsWith("/survey/") ||
                      location.pathname.startsWith("/preview/") ||
                      location.pathname.startsWith("/result/");

  const mainClass = hideSidebar ? "w-full" : "flex-1";
  const mainStyle = isSurveyPage ? {background: `linear-gradient(to bottom, #4c5b6e , #417685 , #417d8c , #e4e9ec , #c4d1d6, #a5b7bf)`}: {};
                      

  return (
    <>
      <ToastContainer />
      <div className="flex min-h-screen w-full">
        {!hideSidebar && (
          isAdminRoute ? <AdminSidebar /> : <Sidebar />
        )}
        <main className={`${mainClass}`} style={mainStyle}>
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default App;