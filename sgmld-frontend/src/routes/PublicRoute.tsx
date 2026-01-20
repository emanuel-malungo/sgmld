import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function PublicRoute() {
    const { user, isAuthenticated, isLoading } = useAuth();


    // if (isLoading) {
    //     return (
    //         <div className="min-h-screen flex items-center justify-center bg-gray-50">
    //             <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1e3a5f]"></div>
    //         </div>
    //     );
    // }


    if (isAuthenticated && user && user.institution) {
        // Redirect to appropriate dashboard if already logged in
        switch (user.institution.type) {
            case 'MINISTRY':
                return <Navigate to="/ministry/dashboard" replace />;
            case 'PROVINCIAL':
                return <Navigate to="/province/dashboard" replace />;
            case 'MUNICIPAL':
                return <Navigate to="/municipality/dashboard" replace />;
            case 'SCHOOL':
                return <Navigate to="/school/dashboard" replace />;
            default:
                return <Navigate to="/auth/login" replace />;
        }
    }

    return <Outlet />;
}
