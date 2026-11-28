import { BrowserRouter, Route, Routes } from "react-router-dom";

const App = () => {
	return (
		<BrowserRouter>
			<Routes>
				<Route path="/" element={<p className="text-primary text-4xl">Root</p>}></Route>
			</Routes>
		</BrowserRouter>
	);
};

export default App;
