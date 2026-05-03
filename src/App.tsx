import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart3, Layout, FileText, Presentation as PresentationIcon, Loader2, Play, LogOut, GitBranch } from 'lucide-react';
import { fetchDataset, EmployeeData } from './lib/data';
import { preprocess, trainModel, PreprocessedData, ModelMetrics } from './lib/ml';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useAuth } from './components/AuthContext';
import { auth } from './lib/firebase';
import { signOut } from 'firebase/auth';
import SignIn from './components/SignIn';

// UI Utility
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Sub-components
import Dashboard from './components/Dashboard';
import TreeViz from './components/TreeViz';
import Report from './components/Report';
import Presentation from './components/Presentation';

type Tab = 'dashboard' | 'viz' | 'report' | 'presentation';

export default function App() {
  const { user, isGuest, loading: authLoading, setGuestMode } = useAuth();
  const [data, setData] = useState<EmployeeData[]>([]);
  const [processed, setProcessed] = useState<PreprocessedData | null>(null);
  const [model, setModel] = useState<any>(null);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  useEffect(() => {
    if (!user && !isGuest) return; // Don't load ML data if not logged in or guest
    
    async function init() {
      setLoading(true);
      const rawData = await fetchDataset();
      setData(rawData);
      
      const p = preprocess(rawData);
      setProcessed(p);
      
      const result = trainModel(p);
      setModel(result.model);
      setMetrics(result.metrics);
      
      setLoading(false);
    }
    init();
  }, [user, isGuest]);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Layout },
    { id: 'report', label: 'Report', icon: FileText },
    { id: 'viz', label: 'Tree Viz', icon: GitBranch },
    { id: 'presentation', label: 'Deck', icon: PresentationIcon },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex flex-col items-center justify-center font-sans text-[#141414]">
        <Loader2 className="w-8 h-8 animate-spin opacity-20" />
      </div>
    );
  }

  if (!user && !isGuest) {
    return <SignIn />;
  }

  const handleSignOut = async () => {
    if (isGuest) {
      setGuestMode(false);
    } else {
      await signOut(auth);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex flex-col items-center justify-center font-sans">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Loader2 className="w-12 h-12 text-[#141414] opacity-20" />
        </motion.div>
        <p className="mt-4 text-sm font-medium tracking-tight text-[#141414]/60 uppercase tracking-widest">
          Initializing ML Engine...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#141414] font-sans selection:bg-[#141414] selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#F5F5F4]/80 backdrop-blur-md border-b border-[#141414]/10 h-16 flex items-center px-6 justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#141414] rounded-lg flex items-center justify-center shadow-lg shadow-black/20">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tighter text-lg uppercase">Employee Attrition</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={cn(
                  "px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all rounded-md flex items-center gap-2",
                  activeTab === tab.id 
                    ? "bg-[#141414] text-white shadow-lg" 
                    : "text-[#141414]/50 hover:bg-[#141414]/5 hover:text-[#141414]"
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <button 
            onClick={handleSignOut}
            className="p-2 text-[#141414]/40 hover:text-red-500 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                metrics={metrics!} 
                model={model} 
                processed={processed!} 
                rawData={data}
              />
            )}
            {activeTab === 'viz' && (
              <TreeViz model={model} processed={processed!} />
            )}
            {activeTab === 'report' && (
              <Report />
            )}
            {activeTab === 'presentation' && (
              <Presentation />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      
      {/* Footer Info */}
      <footer className="fixed bottom-0 left-0 right-0 bg-[#F5F5F4]/80 backdrop-blur-sm border-t border-[#141414]/5 py-2 px-6 flex justify-between items-center z-40">
        <p className="text-[10px] font-mono uppercase opacity-40">
          Model: CART Decision Tree &bull; Dataset: Employee Attrition Analytics
        </p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-mono uppercase opacity-40">System Live</span>
        </div>
      </footer>
    </div>
  );
}
