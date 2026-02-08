import React from 'react';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function QuickAddButton({ onClick }) {
    return (
        <motion.button
            onClick={onClick}
            className="fixed bottom-20 right-4 z-50 w-14 h-14 bg-gradient-to-br from-amber-300 to-amber-400 rounded-full shadow-lg shadow-amber-300/40 flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
        >
            <Plus className="w-7 h-7 text-zinc-800" strokeWidth={2.5} />
        </motion.button>
    );
}