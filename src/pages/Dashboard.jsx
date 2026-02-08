import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { localApi as base44 } from '@/api/localApi';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import MonthSummary from '@/components/dashboard/MonthSummary';
import CategoryBreakdown from '@/components/dashboard/CategoryBreakdown';
import RecentTransactions from '@/components/dashboard/RecentTransactions';
import QuickAddButton from '@/components/transactions/QuickAddButton';
import QuickAddModal from '@/components/transactions/QuickAddModal';

import { useAuth } from '@/lib/AuthContext';

export default function Dashboard() {
    const { user } = useAuth();
    const [showAddModal, setShowAddModal] = useState(false);
    const queryClient = useQueryClient();

    const currentMonth = new Date();
    const previousMonth = subMonths(currentMonth, 1);

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 100),
    });

    const monthlyData = useMemo(() => {
        const currentMonthStart = startOfMonth(currentMonth);
        const currentMonthEnd = endOfMonth(currentMonth);
        const prevMonthStart = startOfMonth(previousMonth);
        const prevMonthEnd = endOfMonth(previousMonth);

        const currentMonthTransactions = transactions.filter(t => {
            const date = new Date(t.date);
            return date >= currentMonthStart && date <= currentMonthEnd;
        });

        const prevMonthTransactions = transactions.filter(t => {
            const date = new Date(t.date);
            return date >= prevMonthStart && date <= prevMonthEnd;
        });

        const calcTotals = (txs) => {
            const income = txs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
            const expenses = txs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
            return { income, expenses };
        };

        const expensesByCategory = currentMonthTransactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {});

        const current = calcTotals(currentMonthTransactions);
        const previous = calcTotals(prevMonthTransactions);

        return {
            income: current.income,
            expenses: current.expenses,
            previousIncome: previous.income,
            previousExpenses: previous.expenses,
            expensesByCategory,
            recentTransactions: currentMonthTransactions,
        };
    }, [transactions]);

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
    };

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
                    <p className="text-sm text-zinc-500 mb-1">
                        {format(currentMonth, "MMMM yyyy", { locale: es })}
                    </p>
                    <h1 className="text-2xl font-bold text-zinc-900">
                        Hola, {user?.name?.split(' ')[0] || 'Usuario'}
                    </h1>
                </motion.div>
            </div>

            {/* Content */}
            <div className="px-4 py-6 space-y-4">
                <MonthSummary
                    income={monthlyData.income}
                    expenses={monthlyData.expenses}
                    previousIncome={monthlyData.previousIncome}
                    previousExpenses={monthlyData.previousExpenses}
                />

                <CategoryBreakdown expenses={monthlyData.expensesByCategory} />

                <RecentTransactions transactions={monthlyData.recentTransactions} />
            </div>

            {/* Quick Add */}
            <QuickAddButton onClick={() => setShowAddModal(true)} />
            <QuickAddModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSuccess={handleSuccess}
            />
        </div>
    );
}