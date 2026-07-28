import React from 'react';

interface Column {
	header: string;
	accessor: string;
	render?: (value: any, row: any) => React.ReactNode;
	className?: string;
}

interface TableProps {
	columns: Column[];
	data: any[];
	keyExtractor?: (row: any) => string | number;
	emptyMessage?: string;
}

export default function Table({
	columns,
	data,
	keyExtractor = (row) => row.id,
	emptyMessage = "Nenhum dado encontrado."
}: TableProps) {
	return (
		<div className="overflow-x-auto">
			<table className="min-w-full divide-y divide-gray-200">
				<thead className="bg-gray-50">
					<tr>
						{columns.map((column, index) => (
							<th
								key={index}
								scope="col"
								className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${column.className || ''}`}
							>
								{column.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody className="bg-white divide-y divide-gray-200">
					{data.length > 0 ? (
						data.map((row, rowIndex) => (
							<tr key={keyExtractor(row) || rowIndex} className="hover:bg-gray-50 transition-colors">
								{columns.map((column, colIndex) => {
									const value = row[column.accessor];
									return (
										<td key={colIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
											{column.render ? column.render(value, row) : value}
										</td>
									);
								})}
							</tr>
						))
					) : (
						<tr>
							<td
								colSpan={columns.length}
								className="px-6 py-10 text-center text-sm text-gray-500"
							>
								{emptyMessage}
							</td>
						</tr>
					)}
				</tbody>
			</table>
		</div>
	);
}
