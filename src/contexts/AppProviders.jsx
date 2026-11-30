import { AuthProvider } from "./AuthContext";
import { BookingProvider } from "./BookingContext";

export const AppProviders = ({ children }) => {
	return (
		<AuthProvider>
			<BookingProvider>{children}</BookingProvider>
		</AuthProvider>
	);
};
