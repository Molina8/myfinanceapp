import React from 'react';
import { motion } from 'framer-motion';
import CategoryIcon, { getCategoryConfig } from '../transactions/CategoryIcon';
import { cn } from '@/lib/utils';

export default function CategoryBreakdown({ expenses }) {
    const total = Object.values(expenses).reduce((sum, val) => sum + val, 0);

    const sortedCategories = Object.entries(expenses)
        .filter(([_, amount]) => amount > 0)
        .sort(([, a], [, b]) => b - a);

    if (sortedCategories.length === 0) {
        return (
            <div className="bg-white rounded-2xl p-6 border border-zinc-100">
                <h3 className="text-sm font-semibold text-zinc-800 mb-4">Gastos por categoría</h3>
                <p className="text-sm text-zinc-400 text-center py-8">
                    No hay gastos registrados este mes
                </p>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 border border-zinc-100"
        >
            <h3 className="text-sm font-semibold text-zinc-800 mb-4">Gastos por categoría</h3>

            {/* Progress Bars */}
            <div className="flex gap-1 h-3 rounded-full overflow-hidden mb-6 bg-zinc-100">
                {sortedCategories.map(([category, amount], index) => {
                    const config = getCategoryConfig(category);
                    const percentage = (amount / total) * 100;

                    return (
                        <motion.div
                            key={category}
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ delay: 0.3 + index * 0.05, duration: 0.5 }}
                            className={cn("h-full", config.color.split(' ')[0])}
                        />
                    );
                })}
            </div>

            {/* Category List */}
            <div className="space-y-3">
                {sortedCategories.map(([category, amount], index) => {
                    const config = getCategoryConfig(category);
                    const percentage = (amount / total) * 100;

                    return (
                        <motion.div
                            key={category}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.05 }}
                            className="flex items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <CategoryIcon category={category} size="sm" />
                                <span className="text-sm font-medium text-zinc-700">
                                    {config.label}
                                </span>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-zinc-800">
                                    €{amount.toFixed(2)}
                                </p>
                                <p className="text-[10px] text-zinc-400">
                                    {percentage.toFixed(0)}%
                                </p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </motion.div>
    );
}