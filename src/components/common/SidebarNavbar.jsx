import { MdOutlineLogout } from "react-icons/md";
import { NavLink } from "react-router-dom";
import logoClean from "../../assets/courtify-logo-clear.png";

const SidebarNavbar = ({ items, onLogout, ariaLabel = "Navigasi dashboard" }) => {
	return (
		<aside className="group sticky top-0 z-40 flex flex-row items-center justify-between bg-neutral px-4 py-3 text-neutral-content shadow-sm md:sticky md:top-0 md:flex-col md:items-stretch md:justify-start md:h-dvh md:w-20 md:shrink-0 md:gap-8 md:overflow-y-auto md:py-8 md:shadow-none md:transition-[width] md:duration-200 md:ease-in-out md:hover:w-64 md:focus-within:w-64 motion-reduce:transition-none">
			<div className="flex items-center gap-4 md:w-full md:justify-start md:gap-0 md:group-hover:gap-4 md:group-focus-within:gap-4 md:transition-[gap] md:duration-200 motion-reduce:transition-none">
				<img src={logoClean} alt="" className="h-12 w-12 object-cover" loading="lazy" />
				<p className="hidden text-xl font-bold md:inline-block md:max-w-0 md:overflow-hidden md:whitespace-nowrap md:px-0 md:opacity-0 md:transition-[max-width,opacity] md:duration-200 md:ease-in-out md:group-hover:max-w-32 md:group-hover:opacity-100 md:group-focus-within:max-w-32 md:group-focus-within:opacity-100 motion-reduce:transition-none">Courtify</p>
			</div>
			<nav className="hidden w-full md:flex" aria-label={ariaLabel}>
				<ul className="menu w-full flex-col gap-1 p-0">
					{items.map(({ label, href, icon: Icon, end }) => (
						<li key={href}>
							<NavLink
								to={href}
								end={end}
								aria-label={label}
								className={({ isActive }) =>
									`btn btn-neutral min-h-11 gap-2 px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content md:justify-start md:gap-3 ${isActive ? "btn-primary" : ""}`
								}
							>
								<Icon className="size-5" aria-hidden="true" />
								<span className="md:inline-block md:max-w-0 md:overflow-hidden md:whitespace-nowrap md:opacity-0 md:transition-[max-width,opacity] md:duration-200 md:ease-in-out md:group-hover:max-w-48 md:group-hover:opacity-100 md:group-focus-within:max-w-48 md:group-focus-within:opacity-100 motion-reduce:transition-none">{label}</span>
							</NavLink>
						</li>
					))}
				</ul>
			</nav>
			<button
				type="button"
				aria-label="Keluar"
				className="btn btn-ghost min-h-11 gap-2 px-3 text-rose-400 hover:bg-rose-400/15 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content md:mt-auto md:w-full md:justify-start md:gap-0 md:group-hover:gap-3 md:group-focus-within:gap-3 md:transition-[gap] md:duration-200 motion-reduce:transition-none"
				onClick={() => onLogout()}
			>
				<MdOutlineLogout className="size-5 shrink-0" aria-hidden="true" />
				<span className="md:inline-block md:max-w-0 md:overflow-hidden md:whitespace-nowrap md:opacity-0 md:transition-[max-width,opacity] md:duration-200 md:ease-in-out md:group-hover:max-w-48 md:group-hover:opacity-100 md:group-focus-within:max-w-48 md:group-focus-within:opacity-100 motion-reduce:transition-none">Keluar</span>
			</button>
		</aside>
	);
};

export default SidebarNavbar;
