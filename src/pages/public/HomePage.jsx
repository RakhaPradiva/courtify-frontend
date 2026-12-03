import { FeaturedVenues, Hero, KeyFeatures, BookingStep, CTA } from "../../components/home";

const HomePage = () => {
	return (
		<div className="w-full">
			<Hero />
			<div className="px-8 flex flex-col gap-8">
				<KeyFeatures />
				<FeaturedVenues />
				<BookingStep />
				<CTA />
			</div>
		</div>
	);
};

export default HomePage;
