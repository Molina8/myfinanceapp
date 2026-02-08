import React, { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { localApi as base44 } from '@/api/localApi';
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, ChevronLeft, ChevronRight, Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TransactionItem from '@/components/transactions/TransactionItem';
import CategoryIcon, { getCategoryConfig, getAllCategories } from '@/components/transactions/CategoryIcon';
import QuickAddButton from '@/components/transactions/QuickAddButton';
import QuickAddModal from '@/components/transactions/QuickAddModal';
import { cn } from '@/lib/utils';

export default function History() {
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(new Date());
    const [filterType, setFilterType] = useState('all');
    const [filterCategory, setFilterCategory] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const queryClient = useQueryClient();

    const { data: transactions = [], isLoading } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list('-date', 500),
    });

    const filteredTransactions = useMemo(() => {
        const monthStart = startOfMonth(selectedMonth);
        const monthEnd = endOfMonth(selectedMonth);

        return transactions.filter(t => {
            const date = parseISO(t.date);
            const inMonth = date >= monthStart && date <= monthEnd;
            const matchesType = filterType === 'all' || t.type === filterType;
            const matchesCategory = !filterCategory || t.category === filterCategory;
            return inMonth && matchesType && matchesCategory;
        });
    }, [transactions, selectedMonth, filterType, filterCategory]);

    const groupedTransactions = useMemo(() => {
        const groups = {};
        filteredTransactions.forEach(t => {
            const dateKey = t.date;
            if (!groups[dateKey]) groups[dateKey] = [];
            groups[dateKey].push(t);
        });
        return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
    }, [filteredTransactions]);

    const handleSuccess = () => {
        queryClient.invalidateQueries({ queryKey: ['transactions'] });
    };

    const navigateMonth = (direction) => {
        setSelectedMonth(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + direction);
            return newDate;
        });
    };

    const clearFilters = () => {
        setFilterType('all');
        setFilterCategory(null);
    };

    const hasActiveFilters = filterType !== 'all' || filterCategory;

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
            <div className="bg-white px-6 pt-12 pb-4 border-b border-zinc-100 sticky top-0 z-30">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold text-zinc-900">Historial</h1>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                            hasActiveFilters ? "bg-amber-100 text-amber-600" : "bg-zinc-100 text-zinc-600"
                        )}
                    >
                        <Filter className="w-5 h-5" />
                    </button>
                </div>

                {/* Month Selector */}
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => navigateMonth(-1)}
                        className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center"
                    >
                        <ChevronLeft className="w-5 h-5 text-zinc-600" />
                    </button>

                    <p className="text-lg font-semibold text-zinc-800 capitalize">
                        {format(selectedMonth, "MMMM yyyy", { locale: es })}
                    </p>

                    <button
                        onClick={() => navigateMonth(1)}
                        className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center"
                    >
                        <ChevronRight className="w-5 h-5 text-zinc-600" />
                    </button>
                </div>
            </div>

            {/* Filters Panel */}
            <AnimatePresence>
                {showFilters && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="bg-white border-b border-zinc-100 overflow-hidden"
                    >
                        <div className="px-6 py-4 space-y-4">
                            {/* Type Filter */}
                            <div>
                                <p className="text-xs text-zinc-500 mb-2">Tipo</p>
                                <div className="flex gap-2">
                                    {['all', 'expense', 'income'].map((type) => (
                                        <button
                                            key={type}
                                            onClick={() => setFilterType(type)}
                                            className={cn(
                                                "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                                filterType === type
                                                    ? "bg-amber-100 text-amber-700"
                                                    : "bg-zinc-100 text-zinc-600"
                                            )}
                                        >
                                            {type === 'all' ? 'Todos' : type === 'expense' ? 'Gastos' : 'Ingresos'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <p className="text-xs text-zinc-500 mb-2">Categoría</p>
                                <div className="flex gap-2 overflow-x-auto pb-2">
                                    {getAllCategories().map((cat) => {
                                        const config = getCategoryConfig(cat);
                                        return (
                                            <button
                                                key={cat}
                                                onClick={() => setFilterCategory(filterCategory === cat ? null : cat)}
                                                className={cn(
                                                    "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all",
                                                    filterCategory === cat
                                                        ? "bg-amber-100 text-amber-700"
                                                        : "bg-zinc-100 text-zinc-600"
                                                )}
                                            >
                                                <CategoryIcon category={cat} size="sm" className="w-6 h-6" />
                                                {config.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {hasActiveFilters && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearFilters}
                                    className="text-zinc-500"
                                >
                                    <X className="w-4 h-4 mr-1" />
                                    Limpiar filtros
                                </Button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Transactions List */}
            <div className="px-4 py-4">
                {groupedTransactions.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-zinc-400">No hay movimientos en este período</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {groupedTransactions.map(([date, txs]) => (
                            <div key={date} className="bg-white rounded-2xl p-4 border border-zinc-100">
                                <p className="text-xs text-zinc-400 font-medium mb-2 uppercase">
                                    {format(parseISO(date), "EEEE, d MMMM", { locale: es })}
                                </p>
                                <div className="divide-y divide-zinc-50">
                                    {txs.map((transaction, idx) => (
                                        <TransactionItem
                                            key={transaction.id}
                                            transaction={transaction}
                                            index={idx}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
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