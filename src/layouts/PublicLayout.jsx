import { Outlet } from "react-router-dom";
import { Navbar, Footer } from "../components";

export const PublicLayout = () => {
	return (
		<>
			<Navbar />
			<div className="min-h-screen bg-base-200 text-base-content">
				<main>
					<Outlet />
				</main>
			</div>
			<Footer />
		</>
	);
};
