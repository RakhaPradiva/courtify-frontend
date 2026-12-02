import { Outlet } from "react-router-dom";

export const AuthLayout = () => {
	return (
		<div className="min-h-screen bg-base-200 flex items-center justify-center px-4 py-10">
			<main className="w-full max-w-sm md:max-w-lg">
				<Outlet />
			</main>
		</div>
	);
};
