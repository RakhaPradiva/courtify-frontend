import { Outlet } from "react-router-dom";
import { BottomNavbar, SidebarNavbar } from "../components/common";
import { useAuth } from "../contexts/AuthContext";
import { OWNER_NAV_LINKS } from "../lib/constants";

export const OwnerLayout = () => {
	const { logout } = useAuth();

	return (
		<div>
			<div className="min-h-dvh bg-base-200 text-base-content lg:flex">
				<SidebarNavbar items={OWNER_NAV_LINKS} onLogout={(navigate) => logout(() => navigate("/"))} ariaLabel="Navigasi owner" />
				<main className="min-w-0 flex-1">
					<Outlet />
				</main>
			</div>
			<BottomNavbar links={OWNER_NAV_LINKS} />
		</div>
	);
};
