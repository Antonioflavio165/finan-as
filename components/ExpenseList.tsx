import React from 'react';
import { Expense } from '../types';
import { X } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onDelete: (id: string) => void;
}

const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onDelete }) => {
  if (expenses.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-neutral-300 font-light">Vazio</p>
      </div>
    );
  }

  const sorted = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((expense) => (
        <div key={expense.id} className="group flex items-center justify-between p-4 bg-white rounded-2xl border border-transparent hover:border-neutral-100 hover:shadow-sm transition-all duration-200">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-400 text-xs font-bold">
               {expense.category.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-neutral-900">{expense.description}</p>
              <p className="text-xs text-neutral-400">
                {new Date(expense.date).toLocaleDateString('pt-BR', {day: '2-digit', month: 'short'})} • {expense.category}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="font-medium text-neutral-900">
              - {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(expense.amount)}
            </span>
            <button
              onClick={() => onDelete(expense.id)}
              className="text-neutral-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ExpenseList;