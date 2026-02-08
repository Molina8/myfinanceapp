import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Camera, Mic, Keyboard, Loader2, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { localApi as base44 } from '@/api/localApi';
import CategoryIcon, { getCategoryConfig, getAllCategories } from './CategoryIcon';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

const inputMethods = [
    { id: 'manual', icon: Keyboard, label: 'Manual' },
    { id: 'photo', icon: Camera, label: 'Foto' },
    { id: 'audio', icon: Mic, label: 'Audio' },
];

export default function QuickAddModal({ isOpen, onClose, onSuccess }) {
    const [step, setStep] = useState(1);
    const [type, setType] = useState('expense');
    const [method, setMethod] = useState('manual');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('');
    const [description, setDescription] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const fileInputRef = useRef(null);

    const resetForm = () => {
        setStep(1);
        setType('expense');
        setMethod('manual');
        setAmount('');
        setCategory('');
        setDescription('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsProcessing(true);
        try {
            const { file_url } = await base44.integrations.Core.UploadFile({ file });

            const result = await base44.integrations.Core.InvokeLLM({
                prompt: `Analiza esta imagen de un ticket o recibo y extrae la información. Responde en español.`,
                file_urls: [file_url],
                response_json_schema: {
                    type: "object",
                    properties: {
                        amount: { type: "number", description: "Monto total" },
                        category: {
                            type: "string",
                            enum: ["food", "transport", "entertainment", "shopping", "bills", "health", "other"],
                            description: "Categoría del gasto"
                        },
                        description: { type: "string", description: "Descripción breve del comercio o concepto" }
                    }
                }
            });

            if (result.amount) setAmount(result.amount.toString());
            if (result.category) setCategory(result.category);
            if (result.description) setDescription(result.description);
            setStep(2);
        } catch (error) {
            console.error('Error processing image:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleAudioRecord = async () => {
        if (isRecording) {
            setIsRecording(false);
            return;
        }

        setIsRecording(true);
        setIsProcessing(true);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            const chunks = [];

            mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

            mediaRecorder.onstop = async () => {
                const blob = new Blob(chunks, { type: 'audio/webm' });
                const file = new File([blob], 'audio.webm', { type: 'audio/webm' });

                try {
                    const { file_url } = await base44.integrations.Core.UploadFile({ file });

                    const result = await base44.integrations.Core.InvokeLLM({
                        prompt: `Transcribe este audio sobre un gasto o ingreso y extrae la información. El usuario dirá algo como "Gasté 50 euros en comida" o "Ingresé 1000 euros de salario". Extrae el monto, tipo (expense/income) y categoría.`,
                        file_urls: [file_url],
                        response_json_schema: {
                            type: "object",
                            properties: {
                                amount: { type: "number" },
                                type: { type: "string", enum: ["expense", "income"] },
                                category: {
                                    type: "string",
                                    enum: ["food", "transport", "entertainment", "shopping", "bills", "health", "savings", "other", "salary", "freelance", "investment"]
                                },
                                description: { type: "string" }
                            }
                        }
                    });

                    if (result.amount) setAmount(result.amount.toString());
                    if (result.type) setType(result.type);
                    if (result.category) setCategory(result.category);
                    if (result.description) setDescription(result.description);
                    setStep(2);
                } catch (error) {
                    console.error('Error processing audio:', error);
                } finally {
                    setIsProcessing(false);
                    setIsRecording(false);
                }
            };

            mediaRecorder.start();

            setTimeout(() => {
                if (mediaRecorder.state === 'recording') {
                    mediaRecorder.stop();
                    stream.getTracks().forEach(track => track.stop());
                }
            }, 5000);

        } catch (error) {
            console.error('Error recording:', error);
            setIsProcessing(false);
            setIsRecording(false);
        }
    };

    const handleSave = async () => {
        if (!amount) return;

        setIsProcessing(true);
        try {
            await base44.entities.Transaction.create({
                type,
                amount: parseFloat(amount),
                category: category || 'uncategorized',
                description,
                date: format(new Date(), 'yyyy-MM-dd'),
                input_method: method,
                is_categorized: !!category,
            });

            onSuccess?.();
            handleClose();
        } catch (error) {
            console.error('Error saving transaction:', error);
        } finally {
            setIsProcessing(false);
        }
    };

    const categories = getAllCategories(type);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                    />

                    <motion.div
                        className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[90vh] overflow-hidden"
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    >
                        <div className="w-12 h-1.5 bg-zinc-200 rounded-full mx-auto mt-3" />

                        <div className="p-6 pb-safe">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-zinc-800">
                                    {step === 1 ? 'Nuevo registro' : 'Confirmar'}
                                </h2>
                                <button
                                    onClick={handleClose}
                                    className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center"
                                >
                                    <X className="w-4 h-4 text-zinc-500" />
                                </button>
                            </div>

                            {step === 1 && (
                                <motion.div
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="space-y-6"
                                >
                                    {/* Type Toggle */}
                                    <div className="flex gap-2 p-1 bg-zinc-100 rounded-xl">
                                        {['expense', 'income'].map((t) => (
                                            <button
                                                key={t}
                                                onClick={() => setType(t)}
                                                className={cn(
                                                    "flex-1 py-2.5 rounded-lg text-sm font-medium transition-all",
                                                    type === t
                                                        ? "bg-white shadow-sm text-zinc-800"
                                                        : "text-zinc-500"
                                                )}
                                            >
                                                {t === 'expense' ? 'Gasto' : 'Ingreso'}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Input Methods */}
                                    <div>
                                        <p className="text-sm text-zinc-500 mb-3">Método de entrada</p>
                                        <div className="flex gap-3">
                                            {inputMethods.map(({ id, icon: Icon, label }) => (
                                                <button
                                                    key={id}
                                                    onClick={() => {
                                                        setMethod(id);
                                                        if (id === 'photo') fileInputRef.current?.click();
                                                        if (id === 'audio') handleAudioRecord();
                                                    }}
                                                    disabled={isProcessing}
                                                    className={cn(
                                                        "flex-1 py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                                                        method === id
                                                            ? "border-amber-300 bg-amber-50"
                                                            : "border-zinc-100 hover:border-zinc-200",
                                                        isProcessing && "opacity-50"
                                                    )}
                                                >
                                                    {isProcessing && method === id ? (
                                                        <Loader2 className="w-6 h-6 text-amber-500 animate-spin" />
                                                    ) : isRecording && id === 'audio' ? (
                                                        <div className="w-6 h-6 rounded-full bg-red-500 animate-pulse" />
                                                    ) : (
                                                        <Icon className={cn(
                                                            "w-6 h-6",
                                                            method === id ? "text-amber-600" : "text-zinc-400"
                                                        )} />
                                                    )}
                                                    <span className={cn(
                                                        "text-xs font-medium",
                                                        method === id ? "text-amber-700" : "text-zinc-500"
                                                    )}>
                                                        {isRecording && id === 'audio' ? 'Grabando...' : label}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            capture="environment"
                                            className="hidden"
                                            onChange={handleFileUpload}
                                        />
                                    </div>

                                    {/* Manual Amount Input */}
                                    {method === 'manual' && (
                                        <div>
                                            <p className="text-sm text-zinc-500 mb-3">Importe</p>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl text-zinc-400">€</span>
                                                <Input
                                                    type="number"
                                                    inputMode="decimal"
                                                    placeholder="0.00"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    className="pl-10 text-2xl font-semibold h-16 rounded-xl border-zinc-200 focus:border-amber-300 focus:ring-amber-300"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {method === 'manual' && amount && (
                                        <Button
                                            onClick={() => setStep(2)}
                                            className="w-full h-12 bg-amber-300 hover:bg-amber-400 text-zinc-800 rounded-xl font-semibold"
                                        >
                                            Continuar
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    )}
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="space-y-6"
                                >
                                    {/* Amount Display */}
                                    <div className="text-center py-4">
                                        <p className="text-sm text-zinc-500 mb-1">
                                            {type === 'expense' ? 'Gasto' : 'Ingreso'}
                                        </p>
                                        <p className={cn(
                                            "text-4xl font-bold",
                                            type === 'expense' ? "text-zinc-800" : "text-emerald-600"
                                        )}>
                                            {type === 'expense' ? '-' : '+'}€{parseFloat(amount || 0).toFixed(2)}
                                        </p>
                                    </div>

                                    {/* Categories */}
                                    <div>
                                        <p className="text-sm text-zinc-500 mb-3">Categoría</p>
                                        <div className="grid grid-cols-4 gap-3">
                                            {categories.map((cat) => {
                                                const config = getCategoryConfig(cat);
                                                return (
                                                    <button
                                                        key={cat}
                                                        onClick={() => setCategory(cat)}
                                                        className={cn(
                                                            "flex flex-col items-center gap-2 p-3 rounded-xl transition-all",
                                                            category === cat
                                                                ? "bg-amber-50 ring-2 ring-amber-300"
                                                                : "bg-zinc-50 hover:bg-zinc-100"
                                                        )}
                                                    >
                                                        <CategoryIcon category={cat} size="sm" />
                                                        <span className="text-[10px] font-medium text-zinc-600">
                                                            {config.label}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div>
                                        <p className="text-sm text-zinc-500 mb-3">Nota (opcional)</p>
                                        <Input
                                            placeholder="Añade una descripción..."
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            className="h-12 rounded-xl border-zinc-200"
                                        />
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <Button
                                            variant="outline"
                                            onClick={() => setStep(1)}
                                            className="flex-1 h-12 rounded-xl"
                                        >
                                            Atrás
                                        </Button>
                                        <Button
                                            onClick={handleSave}
                                            disabled={isProcessing}
                                            className="flex-1 h-12 bg-amber-300 hover:bg-amber-400 text-zinc-800 rounded-xl font-semibold"
                                        >
                                            {isProcessing ? (
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                            ) : (
                                                <>
                                                    <Check className="w-4 h-4 mr-2" />
                                                    Guardar
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}