import { KEY_FEATURES } from "../../lib/constants";

const KeyFeatures = () => {
	return (
		<section className="py-6 my-5 lg:my-10">
			<h2 className="text-center font-bold text-4xl mb-12">
				Keunggulan <span className="text-primary">Courtify</span>
			</h2>
			<div className="mx-auto shadow-md grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
				{KEY_FEATURES.map(({ title, description, icon: Icon }) => (
					<div key={title} className="flex items-center gap-5">
						<div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-slate-50 text-3xl text-emerald-600">
							<Icon aria-hidden="true" />
						</div>
						<div>
							<h3 className="font-semibold text-slate-900">{title}</h3>
							<p className="mt-2 text-slate-600">{description}</p>
						</div>
					</div>
				))}
			</div>
		</section>
	);
};

export default KeyFeatures;
