import { Skeleton } from "../common";

const VenueCardSkeleton = () => (
	<div className="card card-border flex h-full w-full overflow-hidden rounded-2xl border border-base-300 bg-base-100" aria-hidden="true">
		<Skeleton className="aspect-16/10 w-full rounded-t-xl" />
		<div className="card-body gap-2 p-3">
			<Skeleton className="h-5 w-3/4 rounded-field" />
			<Skeleton className="h-3 w-1/2 rounded-field" />
			<Skeleton className="mt-2 h-6 w-24 rounded-field" />
			<Skeleton className="mt-1 h-9 w-full rounded-field" />
		</div>
	</div>
);

export default VenueCardSkeleton;
