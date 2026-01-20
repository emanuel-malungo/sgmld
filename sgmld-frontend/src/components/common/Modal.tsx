import type { ReactNode } from 'react';
import { HiOutlineXMark } from 'react-icons/hi2';
import Button from './form/Button';

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title: string;
	children: ReactNode;
	size?: 'sm' | 'md' | 'lg';
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
	if (!isOpen) return null;

	const sizeClasses = {
		sm: 'max-w-md',
		md: 'max-w-lg',
		lg: 'max-w-2xl',
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
			{/* Backdrop */}
			<div
				className="absolute inset-0 bg-black/50"
				onClick={onClose}
			/>

			{/* Modal */}
			<div className={`relative bg-white rounded-lg shadow-xl ${sizeClasses[size]} w-full my-8 max-h-[90vh] flex flex-col`}>
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b flex-shrink-0">
					<h3 className="text-lg font-semibold text-gray-900">{title}</h3>
					<Button
						onClick={onClose}
						className="text-gray-400 hover:text-gray-600 transition-colors"
						type="button"
					>
						<HiOutlineXMark className="w-6 h-6" />
					</Button>
				</div>

				{/* Content */}
				<div className="p-4 overflow-y-auto flex-1">
					{children}
				</div>
			</div>
		</div>
	);
}
