import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Expense, Category } from '../types';
import { generateInsights } from '../services/geminiService';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface DashboardProps {
  expenses: Expense[];
}

// Paleta Minimalista (Tons de Cinza e Preto)
const COLORS = ['#171717', '#404040', '#737373', '#a3a3a3', '#d4d4d4', '#e5e5e5', '#f5f5f5'];

const Dashboard: React.FC<DashboardProps> = ({ expenses }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  const totalAmount = useMemo(() => expenses.reduce((acc, curr) => acc + curr.amount, 0), [expenses]);
  
  const categoryData = useMemo(() => {
    const grouped: Record<string, number> = {};
    Object.values(Category).forEach(c => grouped[c] = 0);
    
    expenses.forEach(e => {
      if (grouped[e.category] !== undefined) {
        grouped[e.category] += e.amount;
      } else {
        grouped[e.category] = (grouped[e.category] || 0) + e.amount;
      }
    });

    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [expenses]);

  const handleGenerateInsight = async () => {
    setLoadingInsight(true);
    const result = await generateInsights(expenses);
    setInsight(result);
    setLoadingInsight(false);
  };

  return (
    <div className="space-y-8">
      {/* Top Stats - Minimal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-32">
          <p className="text-sm font-medium text-neutral-500">Total Gasto</p>
          <h3 className="text-3xl font-bold text-neutral-900 tracking-tight">
            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAmount)}
          </h3>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-col justify-between h-32">
          <p className="text-sm font-medium text-neutral-500">Top Categoria</p>
          <div className="flex items-end justify-between">
            <h3 className="text-xl font-bold text-neutral-900 truncate">
              {categoryData.length > 0 ? categoryData[0].name : '-'}
            </h3>
            {categoryData.length > 0 && (
                <span className="text-xs text-neutral-400 mb-1">
                    {Math.round((categoryData[0].value / totalAmount) * 100)}% do total
                </span>
            )}
          </div>
        </div>

        <button 
          onClick={handleGenerateInsight}
          disabled={loadingInsight}
          className="group bg-neutral-900 p-6 rounded-2xl shadow-lg shadow-neutral-200 text-left flex flex-col justify-between h-32 hover:bg-black transition-colors relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <Sparkles size={48} />
          </div>
          <div className="flex items-center gap-2 text-neutral-400">
             <Sparkles size={16} />
             <span className="text-xs font-medium uppercase tracking-wider">AI Insights</span>
          </div>
          <div className="flex items-end justify-between">
             <span className="text-white font-medium">
                {loadingInsight ? 'Analisando...' : 'Gerar Análise'}
             </span>
             <ArrowUpRight className="text-white opacity-50 group-hover:opacity-100 transition-opacity" size={20} />
          </div>
        </button>
      </div>

      {/* AI Insight Section */}
      {insight && (
        <div className="bg-neutral-50 p-8 rounded-2xl border border-neutral-100 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-2 h-2 rounded-full bg-neutral-900 animate-pulse"></div>
            <h3 className="font-semibold text-neutral-900">Análise Inteligente</h3>
          </div>
          <div className="prose prose-neutral prose-sm max-w-none text-neutral-600 leading-relaxed">
            <ReactMarkdown>{insight}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Charts - Clean & Monochrome */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] min-h-[350px]">
          <h3 className="text-sm font-semibold text-neutral-900 mb-8">Distribuição</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                   formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
             <div className="h-full flex items-center justify-center text-neutral-300 text-sm">Sem dados</div>
          )}
          {categoryData.length > 0 && (
             <div className="flex flex-wrap gap-3 justify-center mt-4">
                {categoryData.slice(0, 4).map((entry, index) => (
                    <div key={entry.name} className="flex items-center gap-2 text-xs text-neutral-500">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        {entry.name}
                    </div>
                ))}
             </div>
          )}
        </div>

        <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] min-h-[350px]">
          <h3 className="text-sm font-semibold text-neutral-900 mb-8">Comparativo</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 0, right: 0, left: 40, bottom: 0 }}
                barSize={20}
              >
                <XAxis type="number" hide />
                <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={80} 
                    tick={{fontSize: 11, fill: '#737373'}} 
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip 
                  cursor={{fill: '#f5f5f5'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  formatter={(value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-neutral-300 text-sm">Sem dados</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;