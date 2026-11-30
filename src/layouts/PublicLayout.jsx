import { Outlet } from "react-router-dom";

export const PublicLayout = () => {
	return (
		<div className="min-h-screen bg-base-200 text-base-content">
			<main>
				<Outlet />
			</main>
		</div>
	);
}
