import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Presentation as PresentationIcon, Terminal, Target, Database, GitBranch, CheckCircle, Smartphone } from 'lucide-react';

const SLIDES = [
  {
    title: "AI Resignation Forecasting",
    subtitle: "Decision Tree Learning in Retention",
    content: "Predicting employee attrition using industry datasets and custom CART algorithms.",
    icon: PresentationIcon,
    theme: "bg-[#141414] text-white"
  },
  {
    title: "The Problem Space",
    subtitle: "Why Attrition Matters",
    content: "High turnover costs organizations: Recruitment (1.5x salary in ₹), Project Delays, and Tribal Knowledge Loss.",
    icon: Target,
    theme: "bg-white text-[#141414]"
  },
  {
    title: "Dataset Ecosystem",
    subtitle: "Attrition Statistics",
    content: "1,470 Records & 35 Features. Primary indicators prioritized: Monthly Income (₹), Age, Role, Satisfaction, and Overtime.",
    icon: Database,
    theme: "bg-white text-[#141414]"
  },
  {
    title: "The ML Architecture",
    subtitle: "CART Implementation",
    content: "Using Boolean partitioning based on Gini Impurity. Recursive splits create a high-precision roadmap of resignation factors.",
    icon: GitBranch,
    theme: "bg-[#141414] text-white"
  },
  {
    title: "Model Validation",
    subtitle: "Continuous Performance",
    content: "Consistent accuracy (>80%) on hold-out test datasets. Model transparency allows for deep attrition interpretability (Human-in-the-loop).",
    icon: CheckCircle,
    theme: "bg-green-500 text-white"
  },
  {
    title: "System Demo",
    subtitle: "Real-time Inference",
    content: "The dashboard provides an interactive terminal for management teams to input candidate profiles and receive instant probability scores.",
    icon: Smartphone,
    theme: "bg-blue-600 text-white"
  },
  {
    title: "Conclusion",
    subtitle: "Scalable Retention",
    content: "Moving from reactive to proactive management through data-driven transparency and machine learning forecasting.",
    icon: Terminal,
    theme: "bg-[#141414] text-white"
  }
];

export default function Presentation() {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((c) => (c + 1) % SLIDES.length);
  const prev = () => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length);

  const slide = SLIDES[current];

  return (
    <div className="flex flex-col gap-6">
      <div className={`relative h-[500px] rounded-[2rem] overflow-hidden shadow-2xl transition-all duration-500 ${slide.theme}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="h-full w-full p-20 flex flex-col justify-center items-start relative z-10"
          >
            <slide.icon className="w-16 h-16 mb-8 opacity-50" />
            <h4 className="text-sm font-bold uppercase tracking-[0.3em] opacity-60 mb-2">{slide.subtitle}</h4>
            <h1 className="text-6xl font-black tracking-tighter mb-8 leading-[0.9]">{slide.title}</h1>
            <p className="text-xl max-w-2xl leading-relaxed opacity-80">{slide.content}</p>
          </motion.div>
        </AnimatePresence>

        {/* Decorative elements */}
        <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-current opacity-5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-10 flex gap-2">
          {SLIDES.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-500 ${current === i ? 'w-8 bg-current' : 'w-2 bg-current opacity-20'}`} 
            />
          ))}
        </div>
      </div>

      <div className="flex justify-center items-center gap-8">
        <button 
          onClick={prev}
          className="p-4 rounded-full border border-[#141414]/10 hover:bg-[#141414] hover:text-white transition-all shadow-sm active:scale-90"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <span className="text-xs font-black uppercase tracking-widest text-[#141414]/40">
          Slide {current + 1} / {SLIDES.length}
        </span>

        <button 
          onClick={next}
          className="p-4 rounded-full border border-[#141414]/10 hover:bg-[#141414] hover:text-white transition-all shadow-sm active:scale-90"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
