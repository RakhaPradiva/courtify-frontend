const Alert = ({ children, className }) => {
	return (
		<div role="alert" className={`alert alert-soft ${className}`}>
			{children}
		</div>
	);
};

export default Alert;
