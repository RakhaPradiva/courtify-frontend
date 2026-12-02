import VenueCard from "../venue/VenueCard";

const FeaturedVenues = () => {
	return (
		<section className="mb-5 lg:mb-10">
			<div className="flex flex-col gap-3 mb-5">
				<p className="uppercase text-sm text-primary font-semibold">PILIH VENUE, MULAI PERMAINAN</p>
				<h2 className="font-bold text-4xl">Venue favorit untuk tim kamu.</h2>
			</div>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<VenueCard />
				<VenueCard />
				<VenueCard />
			</div>
		</section>
	);
};

export default FeaturedVenues;
