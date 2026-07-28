import { forwardRef, type SelectHTMLAttributes, type ReactNode } from "react";

interface SelectOption {
	value: string | number;
	label: string;
	disabled?: boolean;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
	label?: string;
	error?: string;
	helperText?: string;
	options: SelectOption[];
	placeholder?: string;
	icon?: ReactNode;
	fullWidth?: boolean;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
	(
		{
			label,
			error,
			helperText,
			options,
			placeholder = "Selecione uma opção",
			icon,
			fullWidth = false,
			className = "",
			id,
			...props
		},
		ref
	) => {
		const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");

		const baseSelectStyles = "w-full px-4 py-2.5 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none bg-white";
		
		const errorStyles = error
			? "border-red-500 focus:border-red-500 focus:ring-red-500"
			: "border-gray-300 focus:border-[#A49788] focus:ring-[#A49788]";
		
		const iconPaddingStyles = icon ? "pl-11" : "";

		return (
			<div className={`${fullWidth ? "w-full" : ""}`}>
				{label && (
					<label
						htmlFor={selectId}
						className="block text-sm font-medium text-gray-700 mb-1.5"
					>
						{label}
						{props.required && <span className="text-red-500 ml-1">*</span>}
					</label>
				)}
				
				<div className="relative">
					{icon && (
						<div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
							{icon}
						</div>
					)}
					
					<select
						ref={ref}
						id={selectId}
						className={`${baseSelectStyles} ${errorStyles} ${iconPaddingStyles} ${className}`}
						{...props}
					>
						{placeholder && (
							<option value="" disabled>
								{placeholder}
							</option>
						)}
						{options.map((option) => (
							<option
								key={option.value}
								value={option.value}
								disabled={option.disabled}
							>
								{option.label}
							</option>
						))}
					</select>
					
					{/* Dropdown Arrow */}
					<div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
						<svg
							className="w-5 h-5"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M19 9l-7 7-7-7"
							/>
						</svg>
					</div>
				</div>
				
				{error && (
					<p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
						<svg
							className="w-4 h-4"
							fill="currentColor"
							viewBox="0 0 20 20"
						>
							<path
								fillRule="evenodd"
								d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
								clipRule="evenodd"
							/>
						</svg>
						{error}
					</p>
				)}
				
				{helperText && !error && (
					<p className="mt-1.5 text-sm text-gray-500">{helperText}</p>
				)}
			</div>
		);
	}
);

Select.displayName = "Select";

export default Select;
