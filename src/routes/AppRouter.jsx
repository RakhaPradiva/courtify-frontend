import { Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout, AuthLayout, OwnerLayout, PublicLayout } from "../layouts";
import { ROLES } from "../lib/constants";
import { GuestRoute, ProtectedRoute, RoleRoute } from "./guards";
import { LoginPage, RegisterPage } from "../pages/auth";
import { DetailVenuePage, HomePage, VenuesPage } from "../pages/public";

export const AppRouter = () => {
	return (
		<Routes>
			{/* Auth  */}
			<Route element={<GuestRoute />}>
				<Route element={<AuthLayout />}>
					<Route path="/login" element={<LoginPage />} />
					<Route path="/register" element={<RegisterPage />} />
				</Route>
			</Route>

			<Route path="/" element={<PublicLayout />}>
				<Route index element={<HomePage />} />
				<Route path="/venues" element={<VenuesPage />} />
				<Route path="/venues/:id" element={<DetailVenuePage />} />
				<Route path="/about" element={<p>About</p>} />
			</Route>

			<Route element={<ProtectedRoute />}></Route>

			<Route path="/"></Route>
		</Routes>
	);
};
