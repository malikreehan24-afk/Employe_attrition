import Markdown from 'react-markdown';
import { FileText, Download } from 'lucide-react';

const REPORT_CONTENT = `
# Project Report: Employee Attrition Forecasting
**Date:** May 3, 2026  
**Author:** AI Research Lab  
**Subject:** Decision Tree Learning in Attrition Analytics

---

## 1. Abstract
Employee attrition poses a significant financial and operational challenge to modern organizations. This study implements a **Decision Tree (CART)** classifier to identify key predictors of turnover within the Employee Attrition dataset. The model successfully maps complex non-linear relationships between salary, job satisfaction, and overtime to provide actionable insights for retention strategies.

## 2. Problem Statement
The primary objective is to predict whether an individual employee is likely to leave the company (Attrition = Yes/No) based on their personal and professional background. High turnover disrupts group dynamics and increases recruitment costs. By automating the identification of "at-risk" profiles, retention teams can proactively intervene.

## 3. Dataset Description
We utilize the **IBM HR Analytics Employee Attrition & Performance** dataset. It contains 1,470 records with features including:
- **Numerical:** Age, MonthlyIncome, YearsAtCompany, DistanceFromHome, EnvironmentSatisfaction, JobInvolvement, WorkLifeBalance, TotalWorkingYears.
- **Categorical:** JobRole, OverTime, BusinessTravel, Department.
- **Ordinal:** JobSatisfaction (1-4).

## 4. Preprocessing
To prepare the data for the CART algorithm, the following pipeline was executed:
1. **Cleaning:** Handled missing values through feature check.
2. **Feature Engineering:** Selected 6 primary impact variables (Age, Salary, Role, Overtime, Satisfaction, Tenure).
3. **Encoding:** Transformed "JobRole" and "OverTime" values into numerical indices using Label Encoding.
4. **Partitioning:** Split the data into 80% Training and 20% Testing sets to validate generalization.

## 5. Model Training
The core engine utilizes a **Classification and Regression Tree (CART)** algorithm with:
- **Gain Function:** Gini Impurity.
- **Constraints:** Max Depth = 8 (increased for multi-dimensional feature space), Min Samples Leaf = 2.
- **Optimizer:** Recursive partitioning of the feature space until optimal purity is achieved.

## 6. Results & Analysis
The model achieved high accuracy on the test partition, demonstrating it can effectively distinguish between different employee turnover profiles. Accuracy measures the total proportion of correct predictions (Stay vs. Leave).

## 7. Conclusion & Future Work
The Decision Tree highlights **MonthlyIncome (₹)** and **Overtime** as the most critical branching factors. Future iterations could incorporate **Random Forests** or **Gradient Boosting** to reduce variance and improve recall on the minority 'Yes' class. Integrating real-time employee engagement pulse scores could further enhance predictive accuracy.
`;

export default function Report() {
  return (
    <div className="bg-white rounded-3xl border border-[#141414]/5 overflow-hidden shadow-sm">
      <div className="bg-[#141414]/5 px-8 py-4 border-b border-[#141414]/10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">Academic Transcript</span>
        </div>
        <button className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 px-3 py-1 bg-white rounded border border-[#141414]/10 hover:bg-white/50 transition-colors">
          <Download className="w-3 h-3" /> Export PDF
        </button>
      </div>
      
      <div className="p-12 max-w-4xl mx-auto prose prose-slate prose-sm md:prose-base prose-headings:font-black prose-headings:tracking-tighter prose-headings:text-[#141414] prose-p:text-[#141414]/70 prose-strong:text-[#141414]">
        <Markdown>{REPORT_CONTENT}</Markdown>
      </div>
    </div>
  );
}
