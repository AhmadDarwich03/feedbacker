import { useState } from "react";
import { IoChevronBackOutline,IoChevronForwardOutline, IoHomeOutline, IoLogInOutline, IoPersonOutline, IoPeopleOutline, IoDocumentsOutline } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import logo from "/TV_logo_symbol_rgb_rod.png";
import Cookies from "js-cookie";
import {LiaUsersSolid } from "react-icons/lia";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();
  const userRole = Cookies.get("userRole");

  const handleLogout = () => {
    Cookies.remove("userId");
    Cookies.remove("token");
    Cookies.remove("role");
    navigate("/login");
  };
  
  return (
    <div className={`min-h-screen text-gray-800 flex flex-col p-4 transition-all ${collapsed ? "w-20" : "w-60"} border-r border-gray-600`}>
      <Link to= {userRole === "admin" ? "/dashboard" : "/"} className="flex items-center justify-center mb-2">
        <img 
          src={logo} 
          alt="logo" 
          className={`transition-all duration-300 w-20 mb-4 p-2 rounded`} 
        />
      </Link>
      <button onClick={() => setCollapsed(!collapsed)} className="mb-4 p-2 rounded hover:bg-gray-300" title="Kollapsa">
        {collapsed ? <IoChevronForwardOutline size={28} /> : <IoChevronBackOutline size={28} />}
      </button>

      <nav className="flex flex-col gap-6 flex-grow">
        <Link to={userRole === "admin" ? "/dashboard" : "/"}
          className="p-2 rounded hover:bg-gray-300 flex items-center gap-2"
          title="Hem"
        >
          <IoHomeOutline size={28} />
          {!collapsed && <p>Hem</p>}
      </Link>
        <Link to="/shared-results" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2" title="Delade resultat">
          <IoPeopleOutline size={28} />
          {!collapsed && <p>Delade resultat</p>}
        </Link>
        <Link to="/survey-template" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2" title="Mallar">
          <IoDocumentsOutline size={28} />
          {!collapsed && <p>Mallar</p>}
        </Link>
        {userRole === "admin" && (
          <Link to="/users" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2" title="Användarpanel">
            <LiaUsersSolid size={28} />
            {!collapsed && <p>Användarpanel</p>}
          </Link>
        )}
        <Link to="/account" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2" title="Konto">
          <IoPersonOutline size={28} />
          {!collapsed && <p>Konto</p>}
        </Link>
      </nav>
      <button onClick={handleLogout} className="p-2 rounded hover:bg-gray-300 flex items-center gap-2 mt-auto" title="Logga ut">
        <IoLogInOutline size={28} />
        {!collapsed && <p>Logga ut</p>}
      </button>
    </div>
  );
};

export default Sidebar;
