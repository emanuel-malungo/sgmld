import { type ReactNode } from "react";

interface CardProps {
	children: ReactNode;
	title?: string;
	subtitle?: string;
	icon?: ReactNode;
	headerAction?: ReactNode;
	footer?: ReactNode;
	variant?: "default" | "bordered" | "elevated";
	padding?: "none" | "sm" | "md" | "lg";
	className?: string;
	onClick?: () => void;
	hover?: boolean;
}

export default function Card({
	children,
	title,
	subtitle,
	icon,
	headerAction,
	footer,
	variant = "default",
	padding = "md",
	className = "",
	onClick,
	hover = false,
}: CardProps) {
	const variantStyles = {
		default: "bg-white border border-gray-200",
		bordered: "bg-white border-2 border-gray-300",
		elevated: "bg-white shadow-lg border border-gray-100",
	};

	const paddingStyles = {
		none: "",
		sm: "p-3",
		md: "p-4",
		lg: "p-6",
	};

	const hoverStyles = hover
		? "transition-shadow duration-200 hover:shadow-md cursor-pointer"
		: "";

	const clickableStyles = onClick ? "cursor-pointer" : "";

	return (
		<div
			className={`rounded-lg ${variantStyles[variant]} ${paddingStyles[padding]} ${hoverStyles} ${clickableStyles} ${className}`}
			onClick={onClick}
		>
			{/* Header */}
			{(title || subtitle || icon || headerAction) && (
				<div className="flex items-start justify-between mb-4">
					<div className="flex items-start gap-3 flex-1">
						{icon && (
							<div className="flex-shrink-0 text-[#A49788]">{icon}</div>
						)}
						<div className="flex-1">
							{title && (
								<h3 className="text-lg font-semibold text-gray-900">
									{title}
								</h3>
							)}
							{subtitle && (
								<p className="text-sm text-gray-500 mt-1">{subtitle}</p>
							)}
						</div>
					</div>
					{headerAction && <div className="flex-shrink-0">{headerAction}</div>}
				</div>
			)}

			{/* Content */}
			<div>{children}</div>

			{/* Footer */}
			{footer && (
				<div className="mt-4 pt-4 border-t border-gray-200">{footer}</div>
			)}
		</div>
	);
}
