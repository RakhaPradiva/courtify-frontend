import { BrowserRouter } from "react-router-dom";
import { AppProviders } from "./contexts";
import { AppRouter } from "./routes";

const App = () => {
	return (
		<AppProviders>
			<BrowserRouter>
				<AppRouter />
			</BrowserRouter>
		</AppProviders>
	);
};

export default App;
