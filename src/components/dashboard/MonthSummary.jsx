import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function MonthSummary({ income, expenses, previousIncome, previousExpenses }) {
    const savings = income - expenses;
    const previousSavings = previousIncome - previousExpenses;
    const savingsChange = previousSavings !== 0
        ? ((savings - previousSavings) / Math.abs(previousSavings)) * 100
        : 0;

    const expenseChange = previousExpenses !== 0
        ? ((expenses - previousExpenses) / previousExpenses) * 100
        : 0;

    return (
        <div className="space-y-4">
            {/* Main Balance Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-zinc-900 to-zinc-800 rounded-2xl p-6 text-white"
            >
                <div className="flex items-center gap-2 mb-2">
                    <PiggyBank className="w-5 h-5 text-amber-300" />
                    <span className="text-sm text-zinc-400">Ahorro este mes</span>
                </div>
                <p className={cn(
                    "text-4xl font-bold mb-4",
                    savings >= 0 ? "text-white" : "text-red-400"
                )}>
                    {savings >= 0 ? '+' : ''}€{savings.toFixed(2)}
                </p>

                {savingsChange !== 0 && (
                    <div className={cn(
                        "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium",
                        savingsChange >= 0
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-red-500/20 text-red-400"
                    )}>
                        {savingsChange >= 0 ? (
                            <TrendingUp className="w-3 h-3" />
                        ) : (
                            <TrendingDown className="w-3 h-3" />
                        )}
                        {Math.abs(savingsChange).toFixed(0)}% vs mes anterior
                    </div>
                )}
            </motion.div>

            {/* Income & Expenses */}
            <div className="grid grid-cols-2 gap-3">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-4 border border-zinc-100"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-emerald-600" />
                        </div>
                    </div>
                    <p className="text-xs text-zinc-500 mb-1">Ingresos</p>
                    <p className="text-xl font-bold text-zinc-800">€{income.toFixed(2)}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white rounded-2xl p-4 border border-zinc-100"
                >
                    <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                            <TrendingDown className="w-4 h-4 text-red-600" />
                        </div>
                    </div>
                    <p className="text-xs text-zinc-500 mb-1">Gastos</p>
                    <p className="text-xl font-bold text-zinc-800">€{expenses.toFixed(2)}</p>
                    {expenseChange !== 0 && (
                        <p className={cn(
                            "text-[10px] font-medium mt-1",
                            expenseChange <= 0 ? "text-emerald-600" : "text-red-500"
                        )}>
                            {expenseChange <= 0 ? '↓' : '↑'} {Math.abs(expenseChange).toFixed(0)}%
                        </p>
                    )}
                </motion.div>
            </div>
        </div>
    );
}