import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { localApi as base44 } from '@/api/localApi';
import { motion } from 'framer-motion';
import {
    User, LogOut, Trash2, ChevronRight,
    Target, Bell, Shield, HelpCircle, Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function Settings() {
    const [savingsGoal, setSavingsGoal] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const { user, logout } = useAuth();
    const queryClient = useQueryClient();

    const { data: transactions = [] } = useQuery({
        queryKey: ['transactions'],
        queryFn: () => base44.entities.Transaction.list(),
    });

    useEffect(() => {
        if (user?.savings_goal) {
            setSavingsGoal(user.savings_goal.toString());
        }
    }, [user]);

    const updateGoalMutation = useMutation({
        mutationFn: (goal) => base44.auth.updateMe({ savings_goal: goal }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user'] });
            toast.success('Meta de ahorro actualizada');
        },
    });

    const handleSaveGoal = () => {
        const goal = parseFloat(savingsGoal);
        if (!isNaN(goal) && goal > 0) {
            updateGoalMutation.mutate(goal);
        }
    };

    const handleDeleteAllData = async () => {
        setIsDeleting(true);
        try {
            for (const tx of transactions) {
                await base44.entities.Transaction.delete(tx.id);
            }
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            toast.success('Todos los datos han sido eliminados');
        } catch (error) {
            toast.error('Error al eliminar los datos');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleLogout = () => {
        logout();
    };

    const settingsSections = [
        {
            title: 'Meta de ahorro',
            icon: Target,
            color: 'text-amber-600 bg-amber-100',
            content: (
                <div className="space-y-3">
                    <p className="text-xs text-zinc-500">
                        Establece cuánto quieres ahorrar cada mes
                    </p>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">€</span>
                            <Input
                                type="number"
                                placeholder="500"
                                value={savingsGoal}
                                onChange={(e) => setSavingsGoal(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                        <Button
                            onClick={handleSaveGoal}
                            disabled={updateGoalMutation.isPending}
                            className="bg-amber-300 hover:bg-amber-400 text-zinc-800"
                        >
                            {updateGoalMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                'Guardar'
                            )}
                        </Button>
                    </div>
                </div>
            ),
        },
    ];

    const menuItems = [
        { icon: Bell, label: 'Notificaciones', badge: 'Próximamente' },
        { icon: Shield, label: 'Privacidad', badge: null },
        { icon: HelpCircle, label: 'Ayuda', badge: null },
    ];

    // No explicit loading check because AuthContext handles initial loading in App.jsx
    // but we can check if data is ready for detailed view if needed.

    return (
        <div className="min-h-screen bg-zinc-50 pb-24">
            {/* Header */}
            <div className="bg-white px-6 pt-12 pb-6 border-b border-zinc-100">
                <h1 className="text-2xl font-bold text-zinc-900">Ajustes</h1>
            </div>

            {/* Content */}
            <div className="px-4 py-6 space-y-4">
                {/* User Profile */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-6 border border-zinc-100"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-400 flex items-center justify-center overflow-hidden">
                            {user?.photoURL ? (
                                <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-8 h-8 text-zinc-800" />
                            )}
                        </div>
                        <div>
                            <p className="font-semibold text-zinc-800">{user?.name || user?.displayName || 'Usuario'}</p>
                            <p className="text-sm text-zinc-500">{user?.email}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Settings Sections */}
                {settingsSections.map((section, index) => {
                    const Icon = section.icon;
                    return (
                        <motion.div
                            key={section.title}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * (index + 1) }}
                            className="bg-white rounded-2xl p-6 border border-zinc-100"
                        >
                            <div className="flex items-center gap-3 mb-4">
                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", section.color)}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <h3 className="font-semibold text-zinc-800">{section.title}</h3>
                            </div>
                            {section.content}
                        </motion.div>
                    );
                })}

                {/* Menu Items */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-2xl border border-zinc-100 overflow-hidden"
                >
                    {menuItems.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <button
                                key={item.label}
                                className={cn(
                                    "w-full flex items-center justify-between p-4 hover:bg-zinc-50 transition-colors",
                                    index !== menuItems.length - 1 && "border-b border-zinc-100"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <Icon className="w-5 h-5 text-zinc-400" />
                                    <span className="text-sm font-medium text-zinc-700">{item.label}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {item.badge && (
                                        <span className="text-[10px] px-2 py-0.5 bg-zinc-100 text-zinc-500 rounded-full">
                                            {item.badge}
                                        </span>
                                    )}
                                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                                </div>
                            </button>
                        );
                    })}
                </motion.div>

                {/* Danger Zone */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-3"
                >
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <button className="w-full bg-white rounded-2xl p-4 border border-red-100 flex items-center gap-3 hover:bg-red-50 transition-colors">
                                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                                    <Trash2 className="w-5 h-5 text-red-600" />
                                </div>
                                <div className="text-left">
                                    <p className="text-sm font-medium text-red-600">Eliminar todos los datos</p>
                                    <p className="text-xs text-zinc-500">{transactions.length} registros</p>
                                </div>
                            </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-2xl">
                            <AlertDialogHeader>
                                <AlertDialogTitle>¿Estás seguro?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta acción eliminará permanentemente todos tus datos financieros. No se puede deshacer.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={handleDeleteAllData}
                                    className="bg-red-600 hover:bg-red-700 rounded-xl"
                                    disabled={isDeleting}
                                >
                                    {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Eliminar todo'}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>

                    <button
                        onClick={handleLogout}
                        className="w-full bg-white rounded-2xl p-4 border border-zinc-100 flex items-center gap-3 hover:bg-zinc-50 transition-colors"
                    >
                        <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                            <LogOut className="w-5 h-5 text-zinc-600" />
                        </div>
                        <span className="text-sm font-medium text-zinc-700">Cerrar sesión</span>
                    </button>
                </motion.div>

                {/* App Info */}
                <div className="text-center pt-8 pb-4">
                    <p className="text-xs text-zinc-400">Ahorra.me v1.0</p>
                    <p className="text-xs text-zinc-300 mt-1">Tu app de finanzas personales</p>
                </div>
            </div>
        </div>
    );
}