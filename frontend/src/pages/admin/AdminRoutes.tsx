import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminRoutes = () => {
    const { userInfo } = useSelector((state: any) => state.auth);
    return userInfo && userInfo.role === "admin" ? <Outlet /> : <Navigate to="/error404" replace />;
    }

export default AdminRoutes;
