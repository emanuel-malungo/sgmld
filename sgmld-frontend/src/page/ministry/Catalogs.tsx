import { useState } from "react";
import Container from "../../components/layout/ministry/Container";
import HeaderPage from "../../components/common/HeaderPage";
import { FiBook, FiLayers } from "react-icons/fi";
import Disciplines from "./catalogs/Disciplines";
import Classes from "./catalogs/Classes";

type Tab = "disciplines" | "classes";

export default function CatalogsMinistry() {
	const [activeTab, setActiveTab] = useState<Tab>("disciplines");

	return (
		<Container>
			<HeaderPage
				title="Catálogos Padrão"
				subtitle="Gerenciamento de disciplinas e classes do sistema"
				icon={<FiBook size={28} />}
			/>

			{/* Tabs */}
			<div className="mb-8 border-b border-gray-200">
				<div className="flex space-x-8">
					<button
						onClick={() => setActiveTab("disciplines")}
						className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors relative ${activeTab === "disciplines"
								? "text-[#A49788]"
								: "text-gray-500 hover:text-gray-700"
							}`}
					>
						<FiLayers size={18} />
						Disciplinas
						{activeTab === "disciplines" && (
							<span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788] rounded-t-full" />
						)}
					</button>

					<button
						onClick={() => setActiveTab("classes")}
						className={`flex items-center gap-2 pb-4 text-sm font-medium transition-colors relative ${activeTab === "classes"
								? "text-[#A49788]"
								: "text-gray-500 hover:text-gray-700"
							}`}
					>
						<FiBook size={18} />
						Classes
						{activeTab === "classes" && (
							<span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#A49788] rounded-t-full" />
						)}
					</button>
				</div>
			</div>

			{/* Content */}
			<div className="animate-fade-in">
				{activeTab === "disciplines" && <Disciplines />}
				{activeTab === "classes" && <Classes />}
			</div>
		</Container>
	);
}
