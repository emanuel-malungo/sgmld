import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { InstitutionType } from '../types/auth.types';

interface ProtectedRouteProps {
    allowedRoles?: InstitutionType[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const { user, isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1e3a5f]"></div>
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/auth/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.institution.type)) {
        // Redirect based on user role to their appropriate dashboard
        // prevents users from accessing other institution types' routes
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
