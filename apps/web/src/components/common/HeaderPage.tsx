import { type ReactNode } from "react";

interface HeaderPageProps {
	title: string;
	subtitle?: string;
	icon?: ReactNode;
	actions?: ReactNode;
	breadcrumbs?: { label: string; href?: string }[];
	className?: string;
}

export default function HeaderPage({
	title,
	subtitle,
	icon,
	actions,
	breadcrumbs,
	className = "",
}: HeaderPageProps) {
	return (
		<div className={`mb-6 ${className}`}>
			{/* Breadcrumbs */}
			{breadcrumbs && breadcrumbs.length > 0 && (
				<nav className="flex mb-3" aria-label="Breadcrumb">
					<ol className="flex items-center space-x-2 text-sm">
						{breadcrumbs.map((crumb, index) => (
							<li key={index} className="flex items-center">
								{index > 0 && (
									<svg
										className="w-4 h-4 mx-2 text-gray-400"
										fill="currentColor"
										viewBox="0 0 20 20"
									>
										<path
											fillRule="evenodd"
											d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
											clipRule="evenodd"
										/>
									</svg>
								)}
								{crumb.href ? (
									<a
										href={crumb.href}
										className="text-gray-500 hover:text-[#A49788] transition-colors"
									>
										{crumb.label}
									</a>
								) : (
									<span className="text-gray-900 font-medium">
										{crumb.label}
									</span>
								)}
							</li>
						))}
					</ol>
				</nav>
			)}

			{/* Header Content */}
			<div className="flex items-start justify-between">
				<div className="flex items-start gap-4 flex-1">
					{icon && (
						<div className="shrink-0 p-3 bg-[#A49788]/10 rounded-lg text-[#A49788]">
							{icon}
						</div>
					)}
					<div className="flex-1">
						<h1 className="text-3xl font-bold text-gray-900">{title}</h1>
						{subtitle && (
							<p className="mt-2 text-base text-gray-600">{subtitle}</p>
						)}
					</div>
				</div>

				{/* Actions */}
				{actions && <div className="shrink-0 flex gap-3">{actions}</div>}
			</div>
		</div>
	);
}
