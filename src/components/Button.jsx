const Button = ({ children, ...props }) => {
	return (
		<button type="button" className="btn btn-primary" {...props}>
			{children}
		</button>
	);
};

export default Button;
