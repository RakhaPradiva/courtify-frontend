import { IoStarSharp, IoLocationOutline } from "react-icons/io5";

import { Link } from "react-router-dom";
import { formatRupiah, formatTimeShort } from "../../lib/format";

const VenueCard = ({ name, city, address, openTime, closeTime, price, rating, image, detailsUrl }) => {
	return (
		<article className="card card-border flex h-full w-full overflow-hidden rounded-2xl border bg-base-100 shadow-sm">
			<div className="relative aspect-16/10 overflow-hidden rounded-t-xl">
				<img src={image} alt={`${name} venue`} className="h-full w-full rounded-t-lg object-cover" />

				<span className="badge absolute left-4 top-3 h-auto rounded-lg border-0 bg-white px-2 py-1 text-xs font-medium text-gray-600">
					<IoLocationOutline className="font-bold" /> {city}
				</span>

				<span className="badge absolute right-4 top-3 h-auto gap-1 rounded-lg border-0 bg-white px-2 py-1 text-xs font-semibold text-gray-600">
					<IoStarSharp className="text-orange-500" />
					{rating}
				</span>
			</div>

			<div className="card-body gap-2 p-3">
				<h2 className="card-title text-base font-bold leading-snug">{name}</h2>
				<p className="line-clamp-1 text-xs leading-relaxed text-gray-500">{address}</p>
				<p className="text-sm font-medium text-gray-600">
					{formatTimeShort(openTime)} – {formatTimeShort(closeTime)} WIB
				</p>

				<div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
					<p className="text-base font-bold">
						Mulai dari <span className="text-primary">{formatRupiah(price)} / Jam</span>
					</p>
					<Link to={detailsUrl} className="btn btn-sm ml-auto shrink-0 rounded-xl border-0 bg-primary px-4 text-xs font-semibold text-white">
						Lihat detail
					</Link>
				</div>
			</div>
		</article>
	);
};

export default VenueCard;
