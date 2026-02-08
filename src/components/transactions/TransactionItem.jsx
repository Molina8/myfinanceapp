import React from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import CategoryIcon, { getCategoryConfig } from './CategoryIcon';
import { cn } from '@/lib/utils';

export default function TransactionItem({ transaction, index = 0 }) {
    const config = getCategoryConfig(transaction.category);
    const isExpense = transaction.type === 'expense';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.03 }}
            className="flex items-center justify-between py-3"
        >
            <div className="flex items-center gap-3">
                <CategoryIcon category={transaction.category} size="md" />
                <div>
                    <p className="text-sm font-medium text-zinc-800">
                        {transaction.description || config.label}
                    </p>
                    <p className="text-xs text-zinc-400">
                        {format(new Date(transaction.date), "d MMM", { locale: es })}
                    </p>
                </div>
            </div>
            <p className={cn(
                "text-sm font-semibold",
                isExpense ? "text-zinc-800" : "text-emerald-600"
            )}>
                {isExpense ? '-' : '+'}€{transaction.amount.toFixed(2)}
            </p>
        </motion.div>
    );
}