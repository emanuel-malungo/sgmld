import { type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface ContainerProps {
	children: ReactNode;
}

export default function Container({ children }: ContainerProps) {
	return (
		<div className="flex h-screen bg-gray-50">
			{/* Sidebar */}
			<Sidebar />
			
			{/* Main Content */}
			<div className="flex-1 flex flex-col overflow-hidden">
				{/* Header */}
				<Header />
				
				{/* Page Content */}
				<main className="flex-1 overflow-y-auto p-6">
					{children}
				</main>
			</div>
		</div>
	);
}
