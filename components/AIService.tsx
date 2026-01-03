
import React, { useState } from 'react';
import { BrainCircuit, Sparkles, AlertCircle, CheckCircle2, RefreshCcw } from 'lucide-react';
import { getFinancialAnalysis } from '../services/geminiService';
import { CostCenter, Transaction } from '../types';

interface AIInsightProps {
  centers: CostCenter[];
  transactions: Transaction[];
}

const AIInsight: React.FC<AIInsightProps> = ({ centers, transactions }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await getFinancialAnalysis(centers, transactions);
    setAnalysis(result || null);
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-indigo-900 text-white p-10 rounded-[40px] relative overflow-hidden shadow-2xl shadow-indigo-200">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="max-w-xl text-center md:text-right">
            <div className="inline-flex items-center gap-2 bg-indigo-800/50 px-4 py-2 rounded-full text-xs font-bold mb-6 backdrop-blur-md">
              <Sparkles size={14} className="text-amber-400" />
              <span>مدعوم بتقنيات Gemini AI</span>
            </div>
            <h2 className="text-4xl font-extrabold mb-4 leading-tight">حلول ذكية لإدارة أموالك</h2>
            <p className="text-indigo-200 text-lg">
              احصل على تحليل فوري وعميق لمراكز التكلفة والتدفقات المالية الخاصة بك. سيقوم الذكاء الاصطناعي بدراسة أنماط الصرف وتقديم توصيات مخصصة.
            </p>
          </div>
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className={`group bg-white text-indigo-900 px-10 py-5 rounded-[24px] font-bold text-xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 shadow-xl ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? <RefreshCcw className="animate-spin" size={24} /> : <BrainCircuit className="group-hover:rotate-12 transition-transform" size={24} />}
            <span>{loading ? 'جاري التحليل...' : 'ابدأ التحليل الآن'}</span>
          </button>
        </div>
        
        <div className="absolute top-[-50px] left-[-50px] w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px]"></div>
        <div className="absolute bottom-[-100px] right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {analysis ? (
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 prose prose-indigo max-w-none prose-p:text-slate-600 prose-headings:text-indigo-900 animate-in slide-in-from-top-4 duration-500">
              <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-50">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Sparkles size={24} />
                </div>
                <h3 className="text-2xl font-bold m-0">نتائج التحليل الذكي</h3>
              </div>
              <div className="whitespace-pre-wrap leading-relaxed text-slate-700">
                {analysis}
              </div>
            </div>
          ) : (
            <div className="bg-white/50 border-2 border-dashed border-slate-200 p-20 rounded-[32px] flex flex-col items-center justify-center text-slate-400">
              <BrainCircuit size={64} className="mb-4 opacity-20" />
              <p className="font-medium">اضغط على الزر أعلاه لإنشاء التقرير التحليلي</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
              <CheckCircle2 size={18} className="text-emerald-500" />
              أفضل الأداء
            </h4>
            <div className="space-y-4">
              {centers.sort((a, b) => (b.revenue / b.budget) - (a.revenue / a.budget)).slice(0, 2).map(c => (
                <div key={c.id} className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <p className="font-bold text-emerald-900">{c.name}</p>
                  <p className="text-xs text-emerald-600 mt-1">كفاءة تشغيلية عالية: {(c.revenue / (c.spent || 1)).toFixed(1)}x</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-[28px] border border-slate-100 shadow-sm">
            <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
              <AlertCircle size={18} className="text-rose-500" />
              تنبيهات حرجة
            </h4>
            <div className="space-y-4">
              {centers.filter(c => (c.spent / c.budget) > 0.8).map(c => (
                <div key={c.id} className="p-4 bg-rose-50 rounded-2xl border border-rose-100">
                  <p className="font-bold text-rose-900">{c.name}</p>
                  <p className="text-xs text-rose-600 mt-1">شارفت الميزانية على النفاد ({((c.spent/c.budget)*100).toFixed(0)}%)</p>
                </div>
              ))}
              {centers.filter(c => (c.spent / c.budget) > 0.8).length === 0 && (
                <p className="text-xs text-slate-400 text-center italic">لا توجد تنبيهات حالياً</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsight;
