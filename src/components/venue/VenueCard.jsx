import { IoStarSharp } from "react-icons/io5";
import { Link } from "react-router-dom";

const VenueCard = ({
	name = "Urban Court Cilandak",
	city = "Jakarta",
	address = "Jl. TB Simatupang No. 7, Jakarta",
	openingHours = "Setiap hari · 06.00–23.00",
	price = "Rp130.000 / jam",
	rating = "4.8",
	image,
	detailsUrl = "/venues:id",
}) => {
	return (
		<article className="card card-border flex h-full w-full overflow-hidden rounded-2xl border bg-base-100 p-3 shadow-sm">
			<div className="relative aspect-16/10 overflow-hidden rounded-xl p-2">
				{image ? (
					<img src={image} alt={`${name} venue`} className="h-full w-full rounded-lg object-cover" />
				) : (
					<div aria-hidden="true" className="relative flex h-full items-center justify-center overflow-hidden rounded-lg bg-primary">
						<div className="absolute inset-y-0 left-1/2 border-l-2 border-white/80" />
						<div className="h-12 w-12 rounded-full border-2 border-white/80" />
					</div>
				)}
				<span className="badge absolute left-4 top-3 h-auto rounded-lg border-0 bg-white px-2 py-1 text-xs font-medium text-gray-600">{city}</span>
				<span className="badge absolute right-4 top-3 h-auto gap-1 rounded-lg border-0 bg-white px-2 py-1 text-xs font-semibold text-[#18312e]">
					{rating}
					<IoStarSharp className="text-orange-500" />
				</span>
			</div>

			<div className="card-body gap-1 px-1 pb-1 pt-3">
				<h2 className="card-title text-base font-bold leading-snug">{name}</h2>
				<p className="line-clamp-1 text-xs leading-relaxed text-gray-500">{address}</p>
				<p className="line-clamp-1 text-xs leading-relaxed text-slate-400">{openingHours}</p>
				<div className="mt-auto flex items-center justify-between gap-2 border-t border-[#dfe9e4] pt-3">
					<p className="text-base font-bold text-primary">{price}</p>
					<Link to={detailsUrl} className="btn btn-sm shrink-0 rounded-xl border-0 bg-primary px-4 text-xs font-semibold text-white">
						Lihat detail
					</Link>
				</div>
			</div>
		</article>
	);
};

export default VenueCard;
