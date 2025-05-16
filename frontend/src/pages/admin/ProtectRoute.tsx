import { useSelector } from "react-redux";
import { RootState } from "../../store/index";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const user = useSelector((state: RootState) => state.auth.userInfo);

  // Kommentera bort kontrollen för admin-roll
  if (!user || user.role !== "admin") {
    return <Navigate to="/login" />; // Navigera till inloggningssidan om användaren inte är admin
    }

  // Kontrollera endast om användaren är inloggad
  if (!user) {
    return <Navigate to="/login" />; // Navigera till inloggningssidan om användaren inte är inloggad
  }

  return children;
};

export default ProtectedRoute;