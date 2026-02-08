import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { localApi as base44 } from '@/api/localApi';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { Loader2, TrendingUp, AlertCircle, CheckCircle2, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getCategoryConfig } from '@/components/transactions/CategoryIcon';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function Insights() {
    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 500),
    });

    const insights = useMemo(() => {
        const currentMonth = new Date();
        const currentMonthStart = startOfMonth(currentMonth);
        const currentMonthEnd = endOfMonth(currentMonth);

        // Get last 6 months data
        const monthsData = [];
        for (let i = 5; i >= 0; i--) {
            const monthDate = subMonths(currentMonth, i);
            const monthStart = startOfMonth(monthDate);
            const monthEnd = endOfMonth(monthDate);

            const monthTxs = transactions.filter(t => {
                const date = new Date(t.date);
                return date >= monthStart && date <= monthEnd;
            });

            const income = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expenses = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

            monthsData.push({
                month: format(monthDate, 'MMM', { locale: es }),
                income,
                expenses,
                savings: income - expenses,
            });
        }

        const currentMonthTxs = transactions.filter(t => {
            const date = new Date(t.date);
            return date >= currentMonthStart && date <= currentMonthEnd;
        });

        const prevMonth = subMonths(currentMonth, 1);
        const prevMonthStart = startOfMonth(prevMonth);
        const prevMonthEnd = endOfMonth(prevMonth);

        const prevMonthTxs = transactions.filter(t => {
            const date = new Date(t.date);
            return date >= prevMonthStart && date <= prevMonthEnd;
        });

        // Category comparison
        const currentCategoryExpenses = currentMonthTxs
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const prevCategoryExpenses = prevMonthTxs
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        // Generate insights
        const generatedInsights = [];

        // Check for increased spending categories
        Object.entries(currentCategoryExpenses).forEach(([cat, amount]) => {
            const prevAmount = prevCategoryExpenses[cat] || 0;
            if (prevAmount > 0) {
                const change = ((amount - prevAmount) / prevAmount) * 100;
                if (change > 20) {
                    const config = getCategoryConfig(cat);
                    generatedInsights.push({
                        type: 'warning',
                        icon: AlertCircle,
                        title: `${config.label}: +${change.toFixed(0)}%`,
                        description: `Has gastado €${(amount - prevAmount).toFixed(2)} más que el mes pasado en esta categoría.`,
                    });
                } else if (change < -20) {
                    const config = getCategoryConfig(cat);
                    generatedInsights.push({
                        type: 'success',
                        icon: CheckCircle2,
                        title: `${config.label}: ${change.toFixed(0)}%`,
                        description: `¡Bien hecho! Has reducido €${Math.abs(amount - prevAmount).toFixed(2)} en esta categoría.`,
                    });
                }
            }
        });

        // Savings trend
        const currentSavings = monthsData[5]?.savings || 0;
        const avgSavings = monthsData.slice(0, 5).reduce((sum, m) => sum + m.savings, 0) / 5;

        if (currentSavings > avgSavings * 1.1) {
            generatedInsights.push({
                type: 'success',
                icon: TrendingUp,
                title: 'Ahorro por encima de la media',
                description: `Este mes estás ahorrando €${(currentSavings - avgSavings).toFixed(2)} más que tu promedio.`,
            });
        } else if (currentSavings < avgSavings * 0.9 && avgSavings > 0) {
            generatedInsights.push({
                type: 'tip',
                icon: Lightbulb,
                title: 'Oportunidad de ahorro',
                description: `Podrías ahorrar €${(avgSavings - currentSavings).toFixed(2)} más para igualar tu media mensual.`,
            });
        }

        // Uncategorized transactions
        const uncategorized = currentMonthTxs.filter(t => t.category === 'uncategorized' || !t.is_categorized);
        if (uncategorized.length > 0) {
            generatedInsights.push({
                type: 'tip',
                icon: Lightbulb,
                title: `${uncategorized.length} sin categorizar`,
                description: 'Categoriza tus gastos para obtener mejores insights.',
            });
        }

        return {
            monthsData,
            insights: generatedInsights,
            totalSaved: monthsData.reduce((sum, m) => sum + m.savings, 0),
            avgMonthlyExpenses: monthsData.reduce((sum, m) => sum + m.expenses, 0) / 6,
        };
    }, [transactions]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 pb-24">
            {/* Header */}
            <div className="bg-white px-6 pt-12 pb-6 border-b border-zinc-100">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h1 className="text-2xl font-bold text-zinc-900">Insights</h1>
                    <p className="text-sm text-zinc-500 mt-1">Análisis de los últimos 6 meses</p>
                </motion.div>
            </div>

            {/* Content */}
            <div className="px-4 py-6 space-y-4">
                {/* Savings Summary */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-amber-300 to-amber-400 rounded-2xl p-6"
                >
                    <p className="text-sm text-amber-800 mb-1">Ahorro total (6 meses)</p>
                    <p className={cn(
                        "text-4xl font-bold",
                        insights.totalSaved >= 0 ? "text-zinc-800" : "text-red-700"
                    )}>
                        €{insights.totalSaved.toFixed(2)}
                    </p>
                    <p className="text-sm text-amber-800 mt-2">
                        Media mensual de gastos: €{insights.avgMonthlyExpenses.toFixed(2)}
                    </p>
                </motion.div>

                {/* Monthly Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white rounded-2xl p-6 border border-zinc-100"
                >
                    <h3 className="text-sm font-semibold text-zinc-800 mb-4">Evolución mensual</h3>
                    <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={insights.monthsData} barGap={4}>
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 12, fill: '#71717a' }}
                                />
                                <YAxis hide />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#18181b',
                                        border: 'none',
                                        borderRadius: '12px',
                                        color: 'white',
                                        fontSize: '12px',
                                    }}
                                    formatter={(value, name) => [
                                        `€${value.toFixed(2)}`,
                                        name === 'income' ? 'Ingresos' : name === 'expenses' ? 'Gastos' : 'Ahorro'
                                    ]}
                                />
                                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-emerald-500" />
                            <span className="text-xs text-zinc-500">Ingresos</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-red-500" />
                            <span className="text-xs text-zinc-500">Gastos</span>
                        </div>
                    </div>
                </motion.div>

                {/* AI Insights */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-3"
                >
                    <h3 className="text-sm font-semibold text-zinc-800 px-2">Recomendaciones</h3>

                    {insights.insights.length === 0 ? (
                        <div className="bg-white rounded-2xl p-6 border border-zinc-100 text-center">
                            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                            <p className="text-sm text-zinc-600">¡Todo en orden!</p>
                            <p className="text-xs text-zinc-400 mt-1">
                                Sigue registrando tus gastos para obtener mejores insights
                            </p>
                        </div>
                    ) : (
                        insights.insights.map((insight, index) => {
                            const Icon = insight.icon;
                            const colors = {
                                warning: 'bg-orange-50 border-orange-200 text-orange-600',
                                success: 'bg-emerald-50 border-emerald-200 text-emerald-600',
                                tip: 'bg-blue-50 border-blue-200 text-blue-600',
                            };

                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.3 + index * 0.05 }}
                                    className={cn(
                                        "bg-white rounded-2xl p-4 border flex items-start gap-3",
                                        colors[insight.type]
                                    )}
                                >
                                    <div className={cn(
                                        "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                                        insight.type === 'warning' && "bg-orange-100",
                                        insight.type === 'success' && "bg-emerald-100",
                                        insight.type === 'tip' && "bg-blue-100",
                                    )}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-zinc-800">{insight.title}</p>
                                        <p className="text-xs text-zinc-500 mt-1">{insight.description}</p>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </motion.div>
            </div>
        </div>
    );
}