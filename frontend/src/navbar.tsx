import { useState } from "react";
import { IoChevronBackOutline,IoChevronForwardOutline, IoHomeOutline, IoLogInOutline, IoPersonOutline, IoPeopleOutline, IoDocumentsOutline } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import logo from "/TV_logo_symbol_rgb_rod.png";
import Cookies from "js-cookie";

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {

    Cookies.remove("userId");
    Cookies.remove("token");
    navigate("/login");
  };

  return (
    <div className={`min-h-screen text-gray-800 flex flex-col p-4 transition-all ${collapsed ? "w-20" : "w-60"} border-r border-gray-600`}>
      <img 
        src={logo} 
        alt="logo" 
        className={`transition-all duration-300 w-20 mb-4 p-2 rounded`} 
      />
      
      <button onClick={() => setCollapsed(!collapsed)} className="mb-4 p-2 rounded hover:bg-gray-300">
        {collapsed ? <IoChevronForwardOutline size={28} /> : <IoChevronBackOutline size={28} />}
      </button>

      <nav className="flex flex-col gap-6 flex-grow">
        <Link to="/" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2">
          <IoHomeOutline size={28} />
          {!collapsed && <p>Hem</p>}
        </Link>
        <Link to="/shared-results" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2">
          <IoPeopleOutline size={28} />
          {!collapsed && <p>Delade resultat</p>}
        </Link>
        <Link to="/survey-template" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2">
          <IoDocumentsOutline size={28} />
          {!collapsed && <p>Mallar</p>}
        </Link>
        <Link to="/account" className="p-2 rounded hover:bg-gray-300 flex items-center gap-2">
          <IoPersonOutline size={28} />
          {!collapsed && <p>Konto</p>}
        </Link>
      </nav>
      <button onClick={handleLogout} className="p-2 rounded hover:bg-gray-300 flex items-center gap-2 mt-auto">
        <IoLogInOutline size={28} />
        {!collapsed && <p>Logga ut</p>}
      </button>
    </div>
  );
};

export default Sidebar;
