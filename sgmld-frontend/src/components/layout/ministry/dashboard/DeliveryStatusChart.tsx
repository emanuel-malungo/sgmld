import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import Card from "../../../common/Card";

interface ChartData {
	name: string;
	value: number;
	color: string;
	[key: string]: any;
}

interface DeliveryStatusChartProps {
	data: ChartData[];
}

export default function DeliveryStatusChart({ data }: DeliveryStatusChartProps) {
	const total = data.reduce((sum, item) => sum + item.value, 0);

	const CustomTooltip = ({ active, payload }: any) => {
		if (active && payload && payload.length) {
			const percentage = ((payload[0].value / total) * 100).toFixed(1);
			return (
				<div className="bg-white p-3 shadow-lg rounded-lg border border-gray-200">
					<p className="font-semibold text-gray-900">{payload[0].name}</p>
					<p className="text-sm text-gray-600">
						{payload[0].value.toLocaleString()} pedidos
					</p>
					<p className="text-sm font-medium text-[#A49788]">
						{percentage}% do total
					</p>
				</div>
			);
		}
		return null;
	};

	return (
		<Card
			title="Estado dos Pedidos"
			subtitle="Distribuição por status"
			variant="default"
			padding="lg"
		>
			<ResponsiveContainer width="100%" height={300}>
				<PieChart>
					<Pie
						data={data}
						cx="50%"
						cy="50%"
						labelLine={false}
						label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
						outerRadius={100}
						fill="#8884d8"
						dataKey="value"
					>
						{data.map((entry, index) => (
							<Cell key={`cell-${index}`} fill={entry.color} />
						))}
					</Pie>
					<Tooltip content={<CustomTooltip />} />
					<Legend />
				</PieChart>
			</ResponsiveContainer>

			<div className="mt-6 grid grid-cols-2 gap-4">
				{data.map((item, index) => (
					<div key={index} className="flex items-center gap-3">
						<div
							className="w-4 h-4 rounded"
							style={{ backgroundColor: item.color }}
						/>
						<div>
							<p className="text-sm font-medium text-gray-700">{item.name}</p>
							<p className="text-xs text-gray-500">
								{item.value.toLocaleString()} pedidos
							</p>
						</div>
					</div>
				))}
			</div>
		</Card>
	);
}
