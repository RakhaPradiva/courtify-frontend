const ONBOARDING_STEPS = [
	{ id: "venue", label: "Informasi Venue" },
	{ id: "court", label: "Lapangan & Tarif" },
];

const OnboardingStepper = ({ currentStep }) => (
	<nav aria-label="Tahapan pembuatan venue">
		<ul className="steps steps-horizontal w-full text-xs sm:text-sm">
			{ONBOARDING_STEPS.map((step, index) => {
				const number = index + 1;
				const isComplete = currentStep > number;
				const isCurrent = currentStep === number;

				return (
					<li
						key={step.id}
						className={`step ${isComplete || isCurrent ? "step-primary" : ""}`}
						data-content={isComplete ? "✓" : String(number)}
						aria-current={isCurrent ? "step" : undefined}
					>
						<span className="hidden sm:inline">{step.label}</span>
						<span className="sm:hidden">{number}</span>
					</li>
				);
			})}
		</ul>
	</nav>
);

export default OnboardingStepper;
