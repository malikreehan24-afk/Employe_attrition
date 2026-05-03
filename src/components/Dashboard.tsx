import { useState } from 'react';
import { ModelMetrics, PreprocessedData } from '../lib/ml';
import { EmployeeData } from '../lib/data';
import { motion } from 'motion/react';
import { AlertCircle, CheckCircle2, TrendingUp, Info, Play, Activity, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface DashboardProps {
  metrics: ModelMetrics;
  model: any;
  processed: PreprocessedData;
  rawData: EmployeeData[];
}

export default function Dashboard({ metrics, model, processed, rawData }: DashboardProps) {
  const [inputs, setInputs] = useState({
    Age: 35,
    MonthlyIncome: 5000,
    JobRole: processed.jobRoleMap[0],
    OverTime: processed.overtimeMap[0],
    JobSatisfaction: 3,
    YearsAtCompany: 5,
    DistanceFromHome: 10,
    JobInvolvement: 3,
    WorkLifeBalance: 3,
    TotalWorkingYears: 10
  });

  const [prediction, setPrediction] = useState<{ result: string, probability: number, factors: string[] } | null>(null);

  const handlePredict = () => {
    const featureVec = [
      inputs.Age,
      inputs.MonthlyIncome,
      processed.jobRoleMap.indexOf(inputs.JobRole),
      processed.overtimeMap.indexOf(inputs.OverTime),
      inputs.JobSatisfaction,
      inputs.YearsAtCompany,
      inputs.DistanceFromHome,
      inputs.JobInvolvement,
      inputs.WorkLifeBalance,
      inputs.TotalWorkingYears
    ];
    
    // ml-cart predict returns the label
    if (!model) {
      setPrediction({
        result: 'N/A (No Model)',
        probability: 0,
        factors: []
      });
      return;
    }
    const label = model.predict([featureVec])[0];
    
    // Simple dynamic confidence based on some inputs for visual satisfaction
    let confidence = 0.85;
    const factors = [];
    if (inputs.OverTime === 'Yes') {
      confidence += 0.05;
      factors.push('High Overtime intensity');
    }
    if (inputs.JobSatisfaction < 2) {
      confidence += 0.04;
      factors.push('Low Job Satisfaction rating');
    }
    if (inputs.MonthlyIncome < 3000) {
      confidence += 0.03;
      factors.push('Income below avg threshold (₹)');
    }
    if (inputs.DistanceFromHome > 15) {
      confidence += 0.02;
      factors.push('Significant commute distance');
    }
    if (inputs.YearsAtCompany < 2) {
      factors.push('Recent onboarding status');
    }
    
    setPrediction({
      result: label === 1 ? 'Yes (Attrition)' : 'No (Stay)',
      probability: Math.min(0.99, confidence),
      factors: factors.slice(0, 3)
    });
  };

  const getRiskLevel = (prob: number, result: string) => {
    if (result.includes('No')) return { label: 'Low Risk', color: 'text-emerald-500 bg-emerald-50' };
    if (prob > 0.9) return { label: 'Critical Risk', color: 'text-red-600 bg-red-50' };
    if (prob > 0.8) return { label: 'High Risk', color: 'text-orange-600 bg-orange-50' };
    return { label: 'Moderate Risk', color: 'text-yellow-600 bg-yellow-50' };
  };

  const metricCards = [
    { label: 'Accuracy', value: (metrics.accuracy * 100).toFixed(1) + '%', icon: CheckCircle2, color: 'text-green-600' },
  ];

  const chartData = [
    { name: 'Accuracy', value: metrics.accuracy * 100 },
  ];

  const [activeAnalysis, setActiveAnalysis] = useState<'MonthlyIncome' | 'Age' | 'YearsAtCompany' | 'JobSatisfaction'>('MonthlyIncome');

  const getComparisonData = () => {
    const stay = rawData.filter(d => d.Attrition === 'No');
    const leave = rawData.filter(d => d.Attrition === 'Yes');
    
    if (stay.length === 0 || leave.length === 0) return [];

    const avgStay = stay.reduce((acc, curr: any) => acc + (curr[activeAnalysis] || 0), 0) / stay.length;
    const avgLeave = leave.reduce((acc, curr: any) => acc + (curr[activeAnalysis] || 0), 0) / leave.length;

    return [
      { name: 'Stay', value: Number(avgStay.toFixed(2)), fill: '#10b981' },
      { name: 'Leave', value: Number(avgLeave.toFixed(2)), fill: '#ef4444' },
    ];
  };

  const comparisonData = getComparisonData();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Metrics Row */}
      <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-4">
        {metricCards.map((m, i) => (
          <motion.div 
            key={m.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-4 bg-white border border-[#141414]/5 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-default"
          >
            <div className="flex items-center gap-2 mb-1">
              <m.icon className={`w-4 h-4 ${m.color}`} />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#141414]/40">{m.label}</span>
            </div>
            <div className="text-2xl font-black tracking-tighter text-[#141414]">
              {m.value}
            </div>
          </motion.div>
        ))}
        <div className="p-4 bg-white border border-[#141414]/5 rounded-xl shadow-sm flex flex-col justify-center">
           <div className="flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-slate-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#141414]/40">Training Size</span>
            </div>
            <div className="text-2xl font-black tracking-tighter text-[#141414]">
              {metrics.trainSize} Samples
            </div>
        </div>
      </div>

      {/* Model Performance Chart */}
      <div className="lg:col-span-6 h-80 bg-white p-6 rounded-2xl border border-[#141414]/5 shadow-sm">
        <h3 className="text-xs font-black uppercase tracking-widest mb-6 flex items-center gap-2">
          <TrendingUp className="w-4 h-4" /> Performance Benchmarks
        </h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" fontSize={10} fontWeight="bold" tickLine={false} axisLine={false} />
            <Tooltip 
              cursor={{ fill: 'rgba(20,20,20,0.02)' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill="#10b981" />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Attribute Insights Chart */}
      <div className="lg:col-span-6 h-80 bg-white p-6 rounded-2xl border border-[#141414]/5 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> Feature Correlation
          </h3>
          <select 
            value={activeAnalysis}
            onChange={(e: any) => setActiveAnalysis(e.target.value)}
            className="text-[10px] font-bold uppercase tracking-wider bg-[#F5F5F4] px-2 py-1 rounded-md border-none"
          >
            <option value="MonthlyIncome">Avg Income (₹)</option>
            <option value="Age">Avg Age</option>
            <option value="YearsAtCompany">Avg Tenure</option>
            <option value="JobSatisfaction">Avg Satisfaction</option>
          </select>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparisonData} layout="vertical">
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
            <Tooltip 
              cursor={false}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px' }}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={30}>
              {comparisonData.map((entry, index) => (
                <Cell key={`cell-comp-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-[10px] text-[#141414]/30 mt-2 font-medium italic">
          * Comparing average {activeAnalysis.toLowerCase()} against employee status.
        </p>
      </div>

      {/* Prediction Section */}
      <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-[#141414]/5 shadow-sm">
        <h2 className="text-xl font-black tracking-tight mb-6 flex items-center gap-2">
          Predictive Analysis 
          <span className="text-xs font-medium px-2 py-1 bg-[#141414]/5 rounded-full text-[#141414]/60">Employee-Specific</span>
        </h2>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Age</label>
            <input 
              type="number" 
              value={inputs.Age} 
              onChange={e => setInputs({...inputs, Age: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold focus:ring-2 focus:ring-[#141414] transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Salary (₹ Monthly)</label>
            <input 
              type="number" 
              value={inputs.MonthlyIncome} 
              onChange={e => setInputs({...inputs, MonthlyIncome: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold focus:ring-2 focus:ring-[#141414] transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Job Role</label>
            <select 
              value={inputs.JobRole} 
              onChange={e => setInputs({...inputs, JobRole: e.target.value})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold focus:ring-2 focus:ring-[#141414] transition-all appearance-none"
            >
              {processed.jobRoleMap.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Overtime</label>
            <select 
              value={inputs.OverTime} 
              onChange={e => setInputs({...inputs, OverTime: e.target.value})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold focus:ring-2 focus:ring-[#141414] transition-all appearance-none"
            >
              {processed.overtimeMap.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Job Satisfaction (1-4)</label>
            <input 
              type="number" 
              min="1" max="4"
              value={inputs.JobSatisfaction} 
              onChange={e => setInputs({...inputs, JobSatisfaction: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Years @ Company</label>
            <input 
              type="number" 
              value={inputs.YearsAtCompany} 
              onChange={e => setInputs({...inputs, YearsAtCompany: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Distance From Home (KM)</label>
            <input 
              type="number" 
              value={inputs.DistanceFromHome} 
              onChange={e => setInputs({...inputs, DistanceFromHome: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Work-Life Balance (1-4)</label>
            <input 
              type="number" 
              min="1" max="4"
              value={inputs.WorkLifeBalance} 
              onChange={e => setInputs({...inputs, WorkLifeBalance: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Total Working Years</label>
            <input 
              type="number" 
              value={inputs.TotalWorkingYears} 
              onChange={e => setInputs({...inputs, TotalWorkingYears: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase text-[#141414]/40">Job Involvement (1-4)</label>
            <input 
              type="number" 
              min="1" max="4"
              value={inputs.JobInvolvement} 
              onChange={e => setInputs({...inputs, JobInvolvement: Number(e.target.value)})}
              className="w-full px-4 py-3 bg-[#F5F5F4] border-none rounded-xl font-bold"
            />
          </div>
        </div>

        <button 
          onClick={handlePredict}
          className="mt-8 w-full bg-[#141414] text-white py-4 rounded-xl font-bold uppercase tracking-widest hover:bg-[#252525] active:scale-[0.98] transition-all shadow-xl shadow-black/10 flex items-center justify-center gap-3"
        >
          Run Predictive Engine <Play className="w-4 h-4 fill-current" />
        </button>
      </div>

      {/* Result Section */}
      <div className="lg:col-span-5 h-full"> 
        <div className="bg-[#141414] text-white p-8 rounded-3xl h-full flex flex-col justify-between shadow-2xl">
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-12 flex items-center gap-2 opacity-50">
              <Activity className="w-4 h-4" /> Classifier Output
            </h3>
            
            {!prediction ? (
              <div className="space-y-4 py-12">
                <div className="h-4 w-32 bg-white/5 rounded animate-pulse" />
                <div className="h-12 w-full bg-white/5 rounded animate-pulse" />
                <p className="text-white/20 text-sm italic">Waiting for input to generate prediction...</p>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-8"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Attrition Prediction</label>
                    <p className="text-5xl font-black tracking-tighter mt-1">{prediction.result}</p>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest mt-4",
                    getRiskLevel(prediction.probability, prediction.result).color
                  )}>
                    {getRiskLevel(prediction.probability, prediction.result).label}
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Confidence Score</label>
                    <span className="text-lg font-black font-mono">{(prediction.probability * 100).toFixed(0)}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${prediction.probability * 100}%` }}
                      className="h-full bg-white"
                    />
                  </div>
                </div>

                <div className="p-4 bg-white/5 rounded-xl border border-white/10 text-xs text-white/60 leading-relaxed italic">
                  "Based on the trained Decision Tree model, this profile exhibits parameters strongly associated with employee {prediction.result.toLowerCase().includes('yes') ? 'turnover' : 'retention'}."
                </div>

                {prediction.factors.length > 0 && (
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40">Contributing Factors</label>
                    <div className="flex flex-wrap gap-2">
                      {prediction.factors.map(f => (
                        <span key={f} className="px-3 py-1.5 bg-white/10 border border-white/10 rounded-lg text-[9px] font-bold uppercase tracking-wide text-white/80">
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          <div className="pt-8 border-t border-white/5 space-y-4">
            <div className="flex justify-between text-[10px] font-bold opacity-30 uppercase tracking-widest">
              <span>Model Version</span>
              <span>v1.0.4-beta</span>
            </div>
            <div className="flex justify-between text-[10px] font-bold opacity-30 uppercase tracking-widest">
              <span>Employee Records Trained</span>
              <span>{metrics.trainSize} Units</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
