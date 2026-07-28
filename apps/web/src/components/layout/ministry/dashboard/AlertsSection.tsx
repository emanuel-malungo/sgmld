import Card from "../../../common/Card";
import { FiAlertTriangle, FiClock, FiAlertCircle, FiPackage } from "react-icons/fi";

export interface Alert {
	id: string;
	type: "atraso" | "pendente" | "incidente" | "stock";
	title: string;
	location: string;
	description: string;
	severity: "high" | "medium" | "low";
	time: string;
}

interface AlertsSectionProps {
	alerts: Alert[];
	onViewDetails?: (alertId: string) => void;
}

export default function AlertsSection({
	alerts,
	onViewDetails,
}: AlertsSectionProps) {
	const getAlertIcon = (type: Alert["type"]) => {
		switch (type) {
			case "atraso":
				return <FiClock size={20} />;
			case "pendente":
				return <FiAlertCircle size={20} />;
			case "incidente":
				return <FiAlertTriangle size={20} />;
			case "stock":
				return <FiPackage size={20} />;
		}
	};

	const getSeverityStyles = (severity: Alert["severity"]) => {
		switch (severity) {
			case "high":
				return {
					bg: "bg-red-50",
					border: "border-red-200",
					text: "text-red-700",
					icon: "text-red-600",
				};
			case "medium":
				return {
					bg: "bg-yellow-50",
					border: "border-yellow-200",
					text: "text-yellow-700",
					icon: "text-yellow-600",
				};
			case "low":
				return {
					bg: "bg-blue-50",
					border: "border-blue-200",
					text: "text-blue-700",
					icon: "text-blue-600",
				};
		}
	};

	return (
		<Card
			title="Alertas Críticos"
			subtitle="Situações que requerem atenção imediata"
			variant="default"
			padding="lg"
		>
			{alerts.length === 0 ? (
				<div className="text-center py-8">
					<div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
						<svg
							className="w-8 h-8 text-green-600"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M5 13l4 4L19 7"
							/>
						</svg>
					</div>
					<p className="text-gray-600 font-medium">Nenhum alerta crítico</p>
					<p className="text-sm text-gray-500 mt-1">
						Sistema operando normalmente
					</p>
				</div>
			) : (
				<div className="space-y-3">
					{alerts.map((alert) => {
						const styles = getSeverityStyles(alert.severity);

						return (
							<div
								key={alert.id}
								className={`flex items-start gap-4 p-4 rounded-lg border ${styles.bg} ${styles.border}`}
							>
								<div className={`shrink-0 ${styles.icon}`}>
									{getAlertIcon(alert.type)}
								</div>

								<div className="flex-1 min-w-0">
									<div className="flex items-start justify-between gap-2">
										<div className="flex-1">
											<h4 className={`font-semibold ${styles.text}`}>
												{alert.title}
											</h4>
											<p className="text-sm text-gray-600 mt-1">
												{alert.location}
											</p>
											<p className="text-sm text-gray-700 mt-2">
												{alert.description}
											</p>
										</div>
										<span className="text-xs text-gray-500 whitespace-nowrap">
											{alert.time}
										</span>
									</div>

									{onViewDetails && (
										<button
											onClick={() => onViewDetails(alert.id)}
											className="mt-3 text-sm font-medium text-[#A49788] hover:text-[#8f8373] transition-colors"
										>
											Ver detalhes →
										</button>
									)}
								</div>
							</div>
						);
					})}
				</div>
			)}
		</Card>
	);
}
