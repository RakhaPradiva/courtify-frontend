import { BOOKING_STEPS } from "../../lib/constants";

const BookingStep = () => (
	<section id="steps" className="bg-gray-50 py-20 px-6 md:px-12 lg:px-20">
		<div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16">
			<div className="lg:w-1/3 flex flex-col justify-center">
				<p className="text-primary font-semibold text-sm uppercase mb-4">Cara Booking Lapangan</p>
				<h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
					Pilih venue,
					<br />
					atur jadwal main.
				</h2>
				<p className="text-gray-500 text-base">Dari memilih venue hingga konfirmasi.</p>
			</div>
			<div className="lg:w-2/3">
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-6 relative">
					{BOOKING_STEPS.map((step) => (
						<div key={step.no} className="flex flex-col">
							<span className="text-4xl md:text-5xl font-bold text-primary mb-4">{String(step.no).padStart(2, "0")}</span>
							<h3 className="text-lg font-semibold text-gray-900 mb-2">{step.title}</h3>
							<p className="text-gray-500 text-sm leading-relaxed">{step.description}</p>
						</div>
					))}
				</div>
			</div>
		</div>
	</section>
);

export default BookingStep;
