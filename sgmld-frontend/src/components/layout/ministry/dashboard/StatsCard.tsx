import { type ReactNode } from "react";

interface StatsCardProps {
	title: string;
	value: string | number;
	icon: ReactNode;
	iconBgColor?: string;
	iconColor?: string;
	subtitle?: string;
	trend?: {
		value: string;
		isPositive: boolean;
	};
}

export default function StatsCard({
	title,
	value,
	icon,
	iconBgColor = "bg-[#A49788]/10",
	iconColor = "text-[#A49788]",
	subtitle,
	trend,
}: StatsCardProps) {
	return (
		<div className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
			<div className="flex items-start justify-between">
				<div className="flex-1">
					<p className="text-sm font-medium text-gray-600 mb-2">{title}</p>
					<p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
					{subtitle && (
						<p className="text-xs text-gray-500">{subtitle}</p>
					)}
					{trend && (
						<div className="flex items-center gap-1 mt-2">
							<span
								className={`text-xs font-medium ${
									trend.isPositive ? "text-green-600" : "text-red-600"
								}`}
							>
								{trend.isPositive ? "↑" : "↓"} {trend.value}
							</span>
							<span className="text-xs text-gray-500">vs. mês anterior</span>
						</div>
					)}
				</div>
				<div className={`p-3 rounded-lg ${iconBgColor} ${iconColor}`}>
					{icon}
				</div>
			</div>
		</div>
	);
}
