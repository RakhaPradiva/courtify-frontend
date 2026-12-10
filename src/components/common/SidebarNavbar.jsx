import { MdOutlineLogout } from "react-icons/md";
import { NavLink, useNavigate } from "react-router-dom";
import logoClean from "../../assets/courtify-logo-clear.png";

const SidebarNavbar = ({ items, onLogout, ariaLabel = "Navigasi dashboard" }) => {
	const navigate = useNavigate();
	return (
		<aside className="group sticky top-0 z-40 flex flex-row items-center justify-between bg-neutral px-4 py-3 text-neutral-content shadow-sm md:static md:items-stretch md:justify-between md:gap-4 md:py-5 md:shadow-none lg:sticky lg:top-0 lg:flex-col lg:h-dvh lg:w-20 lg:shrink-0 lg:gap-8 lg:overflow-y-auto lg:py-8 lg:transition-[width] lg:duration-200 lg:ease-in-out lg:hover:w-64 lg:focus-within:w-64 motion-reduce:transition-none">
			<div className="flex items-center gap-4 lg:w-full lg:justify-start lg:gap-0 lg:group-hover:gap-4 lg:group-focus-within:gap-4 lg:transition-[gap] lg:duration-200 motion-reduce:transition-none">
				<img src={logoClean} alt="" className="h-12 w-12 object-cover" loading="lazy" />
				<p className="hidden text-xl font-bold md:block md:px-3 lg:max-w-0 lg:overflow-hidden lg:whitespace-nowrap lg:px-0 lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:ease-in-out lg:group-hover:max-w-32 lg:group-hover:opacity-100 lg:group-focus-within:max-w-32 lg:group-focus-within:opacity-100 motion-reduce:transition-none">Courtify</p>
			</div>
			<nav className="hidden md:flex" aria-label={ariaLabel}>
				<ul className="menu w-full md:flex-row lg:flex-col gap-1 p-0">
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
								<span className="lg:inline-block lg:max-w-0 lg:overflow-hidden lg:whitespace-nowrap lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:ease-in-out lg:group-hover:max-w-48 lg:group-hover:opacity-100 lg:group-focus-within:max-w-48 lg:group-focus-within:opacity-100 motion-reduce:transition-none">{label}</span>
							</NavLink>
						</li>
					))}
				</ul>
			</nav>
			<button
				type="button"
				aria-label="Keluar"
				className="btn btn-ghost min-h-11 gap-2 px-3 text-rose-400 hover:bg-rose-400/15 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-content md:justify-start md:gap-3 lg:mt-auto lg:gap-0 lg:group-hover:gap-3 lg:group-focus-within:gap-3 lg:transition-[gap] lg:duration-200 motion-reduce:transition-none"
				onClick={() => onLogout(() => navigate("/"))}
			>
				<MdOutlineLogout className="size-5 shrink-0" aria-hidden="true" />
				<span className="lg:inline-block lg:max-w-0 lg:overflow-hidden lg:whitespace-nowrap lg:opacity-0 lg:transition-[max-width,opacity] lg:duration-200 lg:ease-in-out lg:group-hover:max-w-48 lg:group-hover:opacity-100 lg:group-focus-within:max-w-48 lg:group-focus-within:opacity-100 motion-reduce:transition-none">Keluar</span>
			</button>
		</aside>
	);
};

export default SidebarNavbar;
