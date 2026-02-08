
// Local storage keys
const STORAGE_KEYS = {
    USER: 'myfinance_user',
    TRANSACTIONS: 'myfinance_transactions'
};

// Helper: Simulate delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock User
const defaultUser = {
    id: 'user_123',
    email: 'demo@example.com',
    full_name: 'Demo User',
    savings_goal: 1000
};

// Mock Transactions
const defaultTransactions = [];

function getStored(key, defaultValue) {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
}

function setStored(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

export const localApi = {
    auth: {
        me: async () => {
            await delay(500);
            return getStored(STORAGE_KEYS.USER, defaultUser);
        },
        updateMe: async (updates) => {
            await delay(500);
            const user = getStored(STORAGE_KEYS.USER, defaultUser);
            const updatedUser = { ...user, ...updates };
            setStored(STORAGE_KEYS.USER, updatedUser);
            return updatedUser;
        },
        logout: async () => {
            await delay(200);
            console.log('Logged out (local mock)');
            window.location.reload();
        }
    },
    entities: {
        Transaction: {
            list: async (sort, limit) => {
                await delay(500);
                let transactions = getStored(STORAGE_KEYS.TRANSACTIONS, defaultTransactions);
                // Simple mock sorting/limiting if needed, or just return all
                return transactions.slice(0, limit || 50);
            },
            create: async (data) => {
                await delay(500);
                const transactions = getStored(STORAGE_KEYS.TRANSACTIONS, defaultTransactions);
                const newTransaction = {
                    id: 'tx_' + Date.now(),
                    created_at: new Date().toISOString(),
                    ...data
                };
                transactions.unshift(newTransaction);
                setStored(STORAGE_KEYS.TRANSACTIONS, transactions);
                return newTransaction;
            },
            delete: async (id) => {
                await delay(500);
                const transactions = getStored(STORAGE_KEYS.TRANSACTIONS, defaultTransactions);
                const filtered = transactions.filter(t => t.id !== id);
                setStored(STORAGE_KEYS.TRANSACTIONS, filtered);
                return { success: true };
            }
        }
    },
    integrations: {
        Core: {
            UploadFile: async ({ file }) => {
                await delay(1000);
                return { file_url: URL.createObjectURL(file) };
            },
            InvokeLLM: async ({ prompt }) => {
                await delay(2000);
                // Simple mock logic based on prompt keywords
                if (prompt.includes('audio')) {
                    return {
                        amount: 25.50,
                        type: 'expense',
                        category: 'food',
                        description: 'Comida (transcripción simulada)'
                    };
                }
                return {
                    amount: 42.00,
                    category: 'shopping',
                    description: 'Compra (análisis de imagen simulado)'
                };
            }
        }
    }
};
