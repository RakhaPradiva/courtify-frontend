import { Outlet } from "react-router-dom";
import { Navbar, Footer, BottomNavbar } from "../components/common";
import { ChatWidget } from "../components/chat";
import { PUBLIC_NAV_LINKS } from "../lib/constants";

export const PublicLayout = () => {
	return (
		<>
			<Navbar />
			<div className="min-h-screen bg-base-200 text-base-content">
				<main className="pb-20 md:pb-0">
					<Outlet />
				</main>
			</div>
			<div className="bg-neutral pb-20 md:pb-0">
				<Footer />
			</div>
			<BottomNavbar links={PUBLIC_NAV_LINKS} />
			<ChatWidget />
		</>
	);
};
