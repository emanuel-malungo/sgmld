import React from "react";
import Card from "./Card";

interface StatCardProps {
	title: string;
	value: string;
	icon: React.ReactNode;
	trend?: string;
	color: string;
}

export default function StatCard({ title, value, icon, trend, color }: StatCardProps) {
	// Helper to extract color class, assuming format "bg-color-500"
	// We want icon background to be lighter version? Or just keep it simpler.
	// The previous implementation used the passed color as bg for icon.

	return (
		<Card padding="lg">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-sm font-medium text-gray-500">{title}</p>
					<h3 className="mt-2 text-3xl font-bold text-gray-900">{value}</h3>
					{trend && <p className="mt-1 text-sm text-gray-500">{trend}</p>}
				</div>
				<div className={`p-3 rounded-lg text-white ${color}`}>
					{icon}
				</div>
			</div>
		</Card>
	);
}
