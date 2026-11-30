import { Navigate, Route, Routes } from "react-router-dom";
import { AdminLayout, AuthLayout, OwnerLayout, PublicLayout } from "../layouts";
import { ROLES } from "../lib/constants";
import { GuestRoute, ProtectedRoute, RoleRoute } from "./guards";

export const AppRouter = () => {
	return (
		<Routes>
			<Route path="/"></Route>
		</Routes>
	);
};
