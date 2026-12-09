/* eslint-disable react-refresh/only-export-components */
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../contexts";
import { ROLES } from "../lib/constants";

export const getDefaultHomeByRole = (user, hasVenue) => {
	if (!user) return "/";
	if (user.role === ROLES.ADMIN) return "/admin";
	if (user.role === ROLES.OWNER) {
		return hasVenue ? "/owner" : "/owner/venues/new";
	}
	return "/";
};

/**
 * Hanya dapat diakses pengguna yang belum login (login / register).
 */
export const GuestRoute = () => {
	const { isAuthenticated, isSyncing, user } = useAuth();
	const location = useLocation();

	if (isAuthenticated && !isSyncing) {
		const redirectTo = location.state?.from?.pathname || getDefaultHomeByRole(user, user.has_venue);
		return <Navigate to={redirectTo} replace />;
	}

	return <Outlet />;
};

/**
 * Memerlukan token autentikasi aktif.
 */
export const ProtectedRoute = () => {
	const { isAuthenticated } = useAuth();
	const location = useLocation();

	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ from: location }} replace />;
	}

	return <Outlet />;
};

/**
 * Memvalidasi peran pengguna serta aturan onboarding venue pertama untuk owner.
 *
 * @param {{ allowedRoles: string[], requireVenue?: boolean, requireNoVenue?: boolean }} props
 */
export const RoleRoute = ({ allowedRoles = [], requireVenue = false, requireNoVenue = false }) => {
	const { isAuthenticated, isSyncing, user, hasVenue } = useAuth();
	const location = useLocation();

	if (!isAuthenticated) {
		return <Navigate to="/login" state={{ from: location }} replace />;
	}

	// Tunggu sinkronisasi GET /me selesai saat baru menyegarkan halaman agar role/has_venue akurat
	if (isSyncing) {
		return (
			<div className="grid min-h-dvh place-items-center bg-base-200" role="status" aria-live="polite">
				<span className="loading loading-spinner loading-lg text-primary" aria-label="Memuat sesi pengguna" />
			</div>
		);
	}

	if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
		return <Navigate to={getDefaultHomeByRole(user, hasVenue)} replace />;
	}

	if (user?.role === ROLES.OWNER) {
		if (requireVenue && !hasVenue) {
			return <Navigate to="/owner/venues/new" replace />;
		}
		if (requireNoVenue && hasVenue) {
			return <Navigate to="/owner" replace />;
		}
	}

	return <Outlet />;
};
