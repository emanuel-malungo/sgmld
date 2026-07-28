import { type ButtonHTMLAttributes, type ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: "primary" | "secondary" | "danger" | "success" | "outline";
	size?: "sm" | "md" | "lg";
	fullWidth?: boolean;
	loading?: boolean;
	icon?: ReactNode;
	iconPosition?: "left" | "right";
	children: ReactNode;
}

export default function Button({
	variant = "primary",
	size = "md",
	fullWidth = false,
	loading = false,
	icon,
	iconPosition = "left",
	children,
	className = "",
	disabled,
	...props
}: ButtonProps) {
	const baseStyles = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
	
	const variants = {
		primary: "bg-[#A49788] text-white hover:bg-[#8f8373] focus:ring-[#A49788]",
		secondary: "bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500",
		danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
		success: "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500",
		outline: "bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 focus:ring-gray-300",
	};
	
	const sizes = {
		sm: "px-3 py-1.5 text-sm gap-1.5",
		md: "px-4 py-2.5 text-base gap-2",
		lg: "px-6 py-3 text-lg gap-2.5",
	};

	const widthClass = fullWidth ? "w-full" : "";

	return (
		<button
			className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
			disabled={disabled || loading}
			{...props}
		>
			{loading ? (
				<>
					<svg
						className="animate-spin h-5 w-5"
						xmlns="http://www.w3.org/2000/svg"
						fill="none"
						viewBox="0 0 24 24"
					>
						<circle
							className="opacity-25"
							cx="12"
							cy="12"
							r="10"
							stroke="currentColor"
							strokeWidth="4"
						></circle>
						<path
							className="opacity-75"
							fill="currentColor"
							d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
						></path>
					</svg>
					<span>Carregando...</span>
				</>
			) : (
				<>
					{icon && iconPosition === "left" && <span>{icon}</span>}
					<span>{children}</span>
					{icon && iconPosition === "right" && <span>{icon}</span>}
				</>
			)}
		</button>
	);
}
