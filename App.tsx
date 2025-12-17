import React, { useState, useEffect } from 'react';
import { Expense, ExpenseDraft } from './types';
import ExpenseForm from './components/ExpenseForm';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import { LayoutDashboard, Plus, History } from 'lucide-react';

const App: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem('financas-ia-expenses');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'list'>('dashboard');

  useEffect(() => {
    localStorage.setItem('financas-ia-expenses', JSON.stringify(expenses));
  }, [expenses]);

  const addExpense = (draft: ExpenseDraft) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      ...draft
    };
    setExpenses(prev => [...prev, newExpense]);
    setActiveTab('dashboard');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-neutral-900 selection:bg-neutral-200">
      <div className="max-w-3xl mx-auto px-6 py-12">
        
        {/* Header Minimalista */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
              Finanças
            </h1>
            <p className="text-neutral-500 mt-1 font-medium">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
          </div>

          {/* Navegação em Pill/Segmented Control */}
          <nav className="bg-white p-1.5 rounded-full border border-neutral-200 shadow-sm inline-flex self-start md:self-auto">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                activeTab === 'dashboard' 
                  ? 'bg-neutral-900 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
              }`}
            >
              <LayoutDashboard size={16} />
              Visão Geral
            </button>
            
            <button
              onClick={() => setActiveTab('add')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                activeTab === 'add' 
                  ? 'bg-neutral-900 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
              }`}
            >
              <Plus size={16} />
              Novo
            </button>

            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                activeTab === 'list' 
                  ? 'bg-neutral-900 text-white shadow-md' 
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
              }`}
            >
              <History size={16} />
              Histórico
            </button>
          </nav>
        </header>

        {/* Main Content */}
        <main className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
          {activeTab === 'dashboard' && <Dashboard expenses={expenses} />}
          
          {activeTab === 'add' && (
            <div className="space-y-12">
               <ExpenseForm onAdd={addExpense} />
               <div className="pt-8 border-t border-neutral-100">
                 <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-6">Recentes</h3>
                 <ExpenseList expenses={expenses.slice(0, 3)} onDelete={deleteExpense} />
               </div>
            </div>
          )}

          {activeTab === 'list' && (
            <ExpenseList expenses={expenses} onDelete={deleteExpense} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;