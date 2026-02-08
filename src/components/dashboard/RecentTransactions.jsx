import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TransactionItem from '../transactions/TransactionItem';

export default function RecentTransactions({ transactions }) {
    const recentTransactions = transactions.slice(0, 5);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-6 border border-zinc-100"
        >
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-zinc-800">Últimos movimientos</h3>
                <Link
                    to={createPageUrl('History')}
                    className="text-xs text-amber-600 font-medium flex items-center gap-1 hover:text-amber-700"
                >
                    Ver todo
                    <ChevronRight className="w-3 h-3" />
                </Link>
            </div>

            {recentTransactions.length === 0 ? (
                <p className="text-sm text-zinc-400 text-center py-8">
                    No hay movimientos aún
                </p>
            ) : (
                <div className="divide-y divide-zinc-50">
                    {recentTransactions.map((transaction, index) => (
                        <TransactionItem
                            key={transaction.id}
                            transaction={transaction}
                            index={index}
                        />
                    ))}
                </div>
            )}
        </motion.div>
    );
}