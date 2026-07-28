import React from 'react';

interface BadgeProps {
	children: React.ReactNode;
	variant?: 'success' | 'warning' | 'danger' | 'neutral' | 'default';
	className?: string;
}

const variants = {
	success: 'bg-green-100 text-green-700',
	warning: 'bg-yellow-100 text-yellow-700',
	danger: 'bg-red-100 text-red-700',
	neutral: 'bg-gray-100 text-gray-700',
	default: 'bg-blue-100 text-blue-700',
};

export default function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
	return (
		<span
			className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
		>
			{children}
		</span>
	);
}
