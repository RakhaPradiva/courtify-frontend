import { Outlet } from "react-router-dom";
import { BottomNavbar, SidebarNavbar } from "../components/common";
import { useAuth } from "../contexts/AuthContext";
import { ADMIN_NAV_LINKS } from "../lib/constants";

export const AdminLayout = () => {
	const { logout } = useAuth();

	return (
		<>
			<div className="min-h-dvh bg-base-200 text-base-content lg:flex">
				<SidebarNavbar items={ADMIN_NAV_LINKS} onLogout={(navigate) => logout(() => navigate("/"))} ariaLabel="Navigasi admin" />
				<main className="min-w-0 flex-1">
					<Outlet />
				</main>
			</div>
			<BottomNavbar links={ADMIN_NAV_LINKS} />
		</>
	);
};
