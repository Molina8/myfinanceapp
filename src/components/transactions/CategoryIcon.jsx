import React from 'react';
import {
    Utensils, Car, Film, ShoppingBag, Receipt,
    Heart, PiggyBank, MoreHorizontal, Briefcase,
    Laptop, TrendingUp, HelpCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const categoryConfig = {
    food: { icon: Utensils, color: 'bg-orange-100 text-orange-600', label: 'Comida' },
    transport: { icon: Car, color: 'bg-blue-100 text-blue-600', label: 'Transporte' },
    entertainment: { icon: Film, color: 'bg-purple-100 text-purple-600', label: 'Ocio' },
    shopping: { icon: ShoppingBag, color: 'bg-pink-100 text-pink-600', label: 'Compras' },
    bills: { icon: Receipt, color: 'bg-red-100 text-red-600', label: 'Facturas' },
    health: { icon: Heart, color: 'bg-green-100 text-green-600', label: 'Salud' },
    savings: { icon: PiggyBank, color: 'bg-amber-100 text-amber-600', label: 'Ahorro' },
    other: { icon: MoreHorizontal, color: 'bg-zinc-100 text-zinc-600', label: 'Otros' },
    salary: { icon: Briefcase, color: 'bg-emerald-100 text-emerald-600', label: 'Salario' },
    freelance: { icon: Laptop, color: 'bg-cyan-100 text-cyan-600', label: 'Freelance' },
    investment: { icon: TrendingUp, color: 'bg-indigo-100 text-indigo-600', label: 'Inversión' },
    uncategorized: { icon: HelpCircle, color: 'bg-zinc-100 text-zinc-500', label: 'Sin categoría' },
};

export const getCategoryConfig = (category) => {
    return categoryConfig[category] || categoryConfig.other;
};

export const getAllCategories = (type = 'expense') => {
    if (type === 'income') {
        return ['salary', 'freelance', 'investment', 'other'];
    }
    return ['food', 'transport', 'entertainment', 'shopping', 'bills', 'health', 'savings', 'other'];
};

export default function CategoryIcon({ category, size = 'md', className }) {
    const config = getCategoryConfig(category);
    const Icon = config.icon;

    const sizes = {
        sm: 'w-8 h-8',
        md: 'w-10 h-10',
        lg: 'w-12 h-12',
    };

    const iconSizes = {
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
    };

    return (
        <div className={cn(
            "rounded-xl flex items-center justify-center",
            sizes[size],
            config.color,
            className
        )}>
            <Icon className={iconSizes[size]} />
        </div>
    );
}