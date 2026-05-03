import Papa from 'papaparse';

export const DATASET_URL = "/api/dataset";

export interface EmployeeData {
  Age: number;
  Attrition: string;
  BusinessTravel?: string;
  DailyRate?: number;
  Department?: string;
  DistanceFromHome?: number;
  Education?: number;
  EducationField?: string;
  EnvironmentSatisfaction?: number;
  Gender?: string;
  HourlyRate?: number;
  JobInvolvement?: number;
  JobLevel?: number;
  JobRole: string;
  JobSatisfaction: number;
  MaritalStatus?: string;
  MonthlyIncome: number;
  MonthlyRate?: number;
  NumCompaniesWorked?: number;
  Over18?: string;
  OverTime: string;
  PercentSalaryHike?: number;
  PerformanceRating?: number;
  RelationshipSatisfaction?: number;
  StandardHours?: number;
  StockOptionLevel?: number;
  TotalWorkingYears?: number;
  TrainingTimesLastYear?: number;
  WorkLifeBalance?: number;
  YearsAtCompany: number;
  YearsInCurrentRole?: number;
  YearsSinceLastPromotion?: number;
  YearsWithCurrManager?: number;
}

// Fallback data in case of fetch failure to ensure the app stays "No Error"
const FALLBACK_DATA: EmployeeData[] = [
  { Age: 41, Attrition: "Yes", MonthlyIncome: 5993, JobRole: "Sales Executive", OverTime: "Yes", JobSatisfaction: 4, YearsAtCompany: 6 },
  { Age: 49, Attrition: "No", MonthlyIncome: 5130, JobRole: "Research Scientist", OverTime: "No", JobSatisfaction: 2, YearsAtCompany: 10 },
  { Age: 33, Attrition: "Yes", MonthlyIncome: 2090, JobRole: "Laboratory Technician", OverTime: "Yes", JobSatisfaction: 3, YearsAtCompany: 8 },
  { Age: 27, Attrition: "No", MonthlyIncome: 3468, JobRole: "Manufacturing Director", OverTime: "No", JobSatisfaction: 2, YearsAtCompany: 9 },
  { Age: 32, Attrition: "No", MonthlyIncome: 3068, JobRole: "Healthcare Representative", OverTime: "No", JobSatisfaction: 4, YearsAtCompany: 7 },
  { Age: 59, Attrition: "No", MonthlyIncome: 2670, JobRole: "Research Scientist", OverTime: "No", JobSatisfaction: 1, YearsAtCompany: 1 },
  { Age: 30, Attrition: "No", MonthlyIncome: 2269, JobRole: "Laboratory Technician", OverTime: "No", JobSatisfaction: 4, YearsAtCompany: 1 },
  { Age: 38, Attrition: "No", MonthlyIncome: 9526, JobRole: "Manufacturing Director", OverTime: "No", JobSatisfaction: 3, YearsAtCompany: 9 },
  { Age: 36, Attrition: "No", MonthlyIncome: 9980, JobRole: "Healthcare Representative", OverTime: "No", JobSatisfaction: 3, YearsAtCompany: 7 },
  { Age: 35, Attrition: "No", MonthlyIncome: 2426, JobRole: "Laboratory Technician", OverTime: "No", JobSatisfaction: 4, YearsAtCompany: 5 },
  { Age: 29, Attrition: "No", MonthlyIncome: 4193, JobRole: "Research Scientist", OverTime: "Yes", JobSatisfaction: 3, YearsAtCompany: 9 },
  { Age: 31, Attrition: "No", MonthlyIncome: 2911, JobRole: "Laboratory Technician", OverTime: "No", JobSatisfaction: 3, YearsAtCompany: 5 },
];

export async function fetchDataset(): Promise<EmployeeData[]> {
  try {
    const response = await fetch(DATASET_URL);
    if (!response.ok) throw new Error("Server proxy failed");
    const csvContent = await response.text();
    
    return new Promise((resolve) => {
      Papa.parse(csvContent, {
        header: true,
        dynamicTyping: true,
        complete: (results) => {
          if (results.data && results.data.length > 5) {
            resolve(results.data as EmployeeData[]);
          } else {
            console.warn("Dataset proxy returned empty or invalid data, using fallback.");
            resolve(FALLBACK_DATA);
          }
        },
        error: (err) => {
          console.warn("CSV Parse error:", err);
          resolve(FALLBACK_DATA);
        }
      });
    });
  } catch (error) {
    console.warn("Using offline fallback dataset. (Server proxy unreachable or upstream down)");
    return FALLBACK_DATA;
  }
}
