
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { TrendingUp, TrendingDown, Wallet, Target } from 'lucide-react';
import { CostCenter, DashboardStats } from '../types';

interface DashboardProps {
  stats: DashboardStats;
  centers: CostCenter[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, centers }) => {
  const chartData = centers.map(c => ({
    name: c.name,
    الميزانية: c.budget,
    المصروفات: c.spent,
    الإيرادات: c.revenue
  }));

  const pieData = [
    { name: 'المصروفات', value: stats.totalSpent, color: '#ef4444' },
    { name: 'الإيرادات', value: stats.totalRevenue, color: '#10b981' },
    { name: 'الميزانية المتبقية', value: Math.max(0, stats.totalBudget - stats.totalSpent), color: '#4f46e5' }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="إجمالي الميزانية" 
          value={stats.totalBudget} 
          icon={<Wallet className="text-indigo-600" size={24} />} 
          color="indigo" 
          percentage={100}
        />
        <StatCard 
          title="إجمالي المصروفات" 
          value={stats.totalSpent} 
          icon={<TrendingDown className="text-rose-500" size={24} />} 
          color="rose" 
          percentage={stats.totalBudget > 0 ? (stats.totalSpent / stats.totalBudget) * 100 : 0}
        />
        <StatCard 
          title="إجمالي الإيرادات" 
          value={stats.totalRevenue} 
          icon={<TrendingUp className="text-emerald-500" size={24} />} 
          color="emerald" 
          percentage={0}
        />
        <StatCard 
          title="مراكز التكلفة النشطة" 
          value={stats.activeCostCenters} 
          icon={<Target className="text-amber-500" size={24} />} 
          color="amber" 
          percentage={0}
          isCount
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-indigo-600 rounded-full"></span>
            تحليل الميزانية مقابل المصروفات (بالجنيه المصري)
          </h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="الميزانية" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="المصروفات" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span className="w-1.5 h-6 bg-emerald-600 rounded-full"></span>
            التوزيع المالي العام
          </h3>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px' }} />
                <Legend verticalAlign="bottom" align="center" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  percentage: number;
  isCount?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, percentage, isCount }) => {
  const colorClasses = {
    indigo: 'bg-indigo-50 border-indigo-100',
    rose: 'bg-rose-50 border-rose-100',
    emerald: 'bg-emerald-50 border-emerald-100',
    amber: 'bg-amber-50 border-amber-100',
  };

  return (
    <div className={`p-6 rounded-3xl border ${colorClasses[color as keyof typeof colorClasses]} transition-transform hover:scale-[1.02]`}>
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-white rounded-2xl shadow-sm">
          {icon}
        </div>
        {!isCount && percentage > 0 && (
          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${percentage > 90 ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
            {percentage.toFixed(1)}%
          </span>
        )}
      </div>
      <h4 className="text-slate-500 text-sm font-bold mb-1">{title}</h4>
      <p className="text-2xl font-black text-black">
        {value.toLocaleString()}
        {!isCount && <span className="text-xs font-bold text-slate-400 mr-1">ج.م</span>}
      </p>
    </div>
  );
};

export default Dashboard;
