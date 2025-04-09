import { Outlet, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./navbar";
import AdminSidebar from "./AdminNavbar";

function App() {
  const location = useLocation();
  const pathname = location.pathname;

  const noSidebarRoutes = ["/login", "/register", "/error404"];
  const adminPaths = ["/dashboard", "/users"];

  //const hideSidebar = location.pathname === "/login" || location.pathname === "/register" || location.pathname === "/error404" || location.pathname === "/dashboard";
  const hideSidebar = noSidebarRoutes.includes(pathname);
  const isAdminRoute = adminPaths.includes(pathname);

  return (
    <>
      <ToastContainer />
      <div className="flex h-screen w-full">
        {!hideSidebar && (
          isAdminRoute ? <AdminSidebar /> : <Sidebar />
        )}
        <main className={hideSidebar ? "w-full" : "flex-1"}>
          <Outlet />
        </main>
      </div>
    </>
  );
}

export default App;