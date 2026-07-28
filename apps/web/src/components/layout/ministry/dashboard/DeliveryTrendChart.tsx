import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import Card from "../../../common/Card";

interface MonthlyData {
	month: string;
	pedidos: number;
	entregas: number;
}

interface DeliveryTrendChartProps {
	data: MonthlyData[];
}

export default function DeliveryTrendChart({ data }: DeliveryTrendChartProps) {
	const CustomTooltip = ({ active, payload, label }: any) => {
		if (active && payload && payload.length) {
			return (
				<div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200">
					<p className="font-semibold text-gray-900 mb-2">{label}</p>
					<p className="text-sm text-[#A49788]">
						Pedidos: {payload[0].value.toLocaleString()}
					</p>
					<p className="text-sm text-green-600">
						Entregas: {payload[1].value.toLocaleString()}
					</p>
				</div>
			);
		}
		return null;
	};

	return (
		<Card
			title="Tendência de Entregas"
			subtitle="Evolução mensal de pedidos e entregas"
			variant="default"
			padding="lg"
		>
			<ResponsiveContainer width="100%" height={300}>
				<LineChart
					data={data}
					margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
				>
					<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
					<XAxis
						dataKey="month"
						tick={{ fontSize: 12 }}
						stroke="#6b7280"
					/>
					<YAxis tick={{ fontSize: 12 }} stroke="#6b7280" />
					<Tooltip content={<CustomTooltip />} />
					<Legend />
					<Line
						type="monotone"
						dataKey="pedidos"
						stroke="#A49788"
						strokeWidth={3}
						name="Pedidos Recebidos"
						dot={{ r: 4 }}
						activeDot={{ r: 6 }}
					/>
					<Line
						type="monotone"
						dataKey="entregas"
						stroke="#10b981"
						strokeWidth={3}
						name="Entregas Concluídas"
						dot={{ r: 4 }}
						activeDot={{ r: 6 }}
					/>
				</LineChart>
			</ResponsiveContainer>
		</Card>
	);
}
