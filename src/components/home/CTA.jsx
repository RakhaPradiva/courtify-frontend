import { Link } from "react-router-dom";

const CTA = () => {
	return (
		<section className="w-full mb-5 px-6 lg:px-12 bg-slate-900 rounded-2xl">
			<div className="flex flex-col items-start gap-6 px-2 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-10">
				<div className="max-w-md">
					<h2 className="text-2xl font-bold text-white sm:text-3xl">Siap Bermain?</h2>
					<p className="mt-2 text-slate-300">Mulai jelajahi venue disekitarmu.</p>
				</div>

				<div className="flex w-full items-center gap-6 sm:w-auto">
					<Link to="/venues" className="btn btn-primary w-full text-sm font-semibold sm:w-auto">
						Lihat Venue
					</Link>
				</div>
			</div>
		</section>
	);
};

export default CTA;
