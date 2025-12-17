import React, { useState } from 'react';
import { Category, ExpenseDraft } from '../types';
import { parseExpenseFromText } from '../services/geminiService';
import { Sparkles, Plus, Type } from 'lucide-react';

interface ExpenseFormProps {
  onAdd: (draft: ExpenseDraft) => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAdd }) => {
  const [mode, setMode] = useState<'manual' | 'ai'>('ai');
  const [loading, setLoading] = useState(false);
  
  const [aiInput, setAiInput] = useState('');
  
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>(Category.FOOD);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    setLoading(true);
    const result = await parseExpenseFromText(aiInput);
    setLoading(false);

    if (result && result.amount && result.description && result.category && result.date) {
        onAdd(result as ExpenseDraft);
        setAiInput('');
    } else {
        alert("Não entendi. Tente novamente.");
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    onAdd({
      description,
      amount: parseFloat(amount),
      category,
      date,
    });

    setDescription('');
    setAmount('');
    setCategory(Category.FOOD);
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <div className="bg-white rounded-3xl border border-neutral-100 shadow-sm overflow-hidden">
      {/* Toggle */}
      <div className="flex p-2 gap-2 bg-neutral-50/50">
        <button
          onClick={() => setMode('ai')}
          className={`flex-1 py-3 text-sm font-medium rounded-2xl flex items-center justify-center gap-2 transition-all ${
            mode === 'ai' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <Sparkles size={16} />
          <span>IA Magic</span>
        </button>
        <button
          onClick={() => setMode('manual')}
          className={`flex-1 py-3 text-sm font-medium rounded-2xl flex items-center justify-center gap-2 transition-all ${
            mode === 'manual' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-400 hover:text-neutral-600'
          }`}
        >
          <Type size={16} />
          <span>Manual</span>
        </button>
      </div>

      <div className="p-6 md:p-8">
        {mode === 'ai' ? (
          <form onSubmit={handleAiSubmit} className="space-y-6">
            <div>
              <textarea
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder="Ex: Uber para casa R$ 25,00 hoje"
                className="w-full p-4 text-lg border-0 bg-neutral-50 rounded-2xl focus:ring-0 text-neutral-900 placeholder:text-neutral-300 min-h-[120px] resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !aiInput.trim()}
              className="w-full bg-black hover:bg-neutral-800 text-white font-medium py-4 px-6 rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Processando...' : 'Adicionar Inteligente'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleManualSubmit} className="space-y-6">
            <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider pl-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-4 bg-neutral-50 border-0 rounded-2xl focus:ring-0 text-neutral-900"
                  placeholder="Nome da despesa"
                />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider pl-1">Valor</label>
                <input
                  type="number"
                  required
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-4 bg-neutral-50 border-0 rounded-2xl focus:ring-0 text-neutral-900"
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1">
                 <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider pl-1">Data</label>
                 <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-4 bg-neutral-50 border-0 rounded-2xl focus:ring-0 text-neutral-900"
                />
              </div>
            </div>

            <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider pl-1">Categoria</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.values(Category).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`py-2 px-3 rounded-xl text-xs font-medium transition-colors border ${
                        category === cat 
                          ? 'bg-black text-white border-black' 
                          : 'bg-white text-neutral-500 border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
            </div>

            <button
              type="submit"
              className="w-full bg-black hover:bg-neutral-800 text-white font-medium py-4 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 mt-4"
            >
              <Plus size={20} />
              Salvar
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ExpenseForm;