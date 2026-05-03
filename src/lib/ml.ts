import { DecisionTreeClassifier } from 'ml-cart';
import { EmployeeData } from './data';

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  testSize: number;
  trainSize: number;
}

export interface PreprocessedData {
  features: number[][];
  labels: number[];
  featureNames: string[];
  jobRoleMap: string[];
  overtimeMap: string[];
}

export function preprocess(data: EmployeeData[]): PreprocessedData {
  // Filters out rows with missing important values
  const cleanData = data.filter(d => d.Age && d.MonthlyIncome && d.JobRole && d.OverTime);
  
  // Encoders
  const jobRoles = Array.from(new Set(cleanData.map(d => d.JobRole)));
  const overtimeOptions = Array.from(new Set(cleanData.map(d => d.OverTime)));
  
  const features = cleanData.map(d => [
    d.Age || 0,
    d.MonthlyIncome || 0,
    jobRoles.indexOf(d.JobRole),
    overtimeOptions.indexOf(d.OverTime),
    d.JobSatisfaction || 0,
    d.YearsAtCompany || 0,
    d.DistanceFromHome || 0,
    d.JobInvolvement || 0,
    d.WorkLifeBalance || 0,
    d.TotalWorkingYears || 0
  ]);
  
  const labels = cleanData.map(d => d.Attrition === 'Yes' ? 1 : 0);
  
  return {
    features,
    labels,
    featureNames: [
      'Age', 
      'MonthlyIncome', 
      'JobRole', 
      'OverTime', 
      'JobSatisfaction', 
      'YearsAtCompany',
      'DistanceFromHome',
      'JobInvolvement',
      'WorkLifeBalance',
      'TotalWorkingYears'
    ],
    jobRoleMap: jobRoles,
    overtimeMap: overtimeOptions
  };
}

export function trainModel(processed: PreprocessedData) {
  const { features, labels } = processed;
  
  if (features.length === 0 || labels.length === 0) {
    return {
      model: null,
      metrics: {
        accuracy: 0,
        precision: 0,
        recall: 0,
        f1Score: 0,
        trainSize: 0,
        testSize: 0
      } as ModelMetrics
    };
  }

  // Shuffle data for better generalization
  const indices = [...Array(features.length).keys()];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  
  const shuffledX = indices.map(i => features[i]);
  const shuffledY = indices.map(i => labels[i]);

  // Split data 80/20 with basic stratification
  const class1Indices = indices.filter(i => labels[i] === 1);
  const class0Indices = indices.filter(i => labels[i] === 0);
  
  const splitIdx1 = Math.max(1, Math.floor(class1Indices.length * 0.8));
  const splitIdx0 = Math.max(1, Math.floor(class0Indices.length * 0.8));
  
  const trainIndices = [
    ...class1Indices.slice(0, splitIdx1),
    ...class0Indices.slice(0, splitIdx0)
  ];
  const testIndices = [
    ...class1Indices.slice(splitIdx1),
    ...class0Indices.slice(splitIdx0)
  ];
  
  const xTrainRaw = trainIndices.map(i => features[i]);
  const yTrainRaw = trainIndices.map(i => labels[i]);
  
  const xTest = testIndices.map(i => features[i]);
  const yTest = testIndices.map(i => labels[i]);
  
  // Simple Oversampling to balance classes in Training Set
  const xTrain: number[][] = [];
  const yTrain: number[] = [];
  
  const tClass1 = xTrainRaw.filter((_, i) => yTrainRaw[i] === 1);
  const tClass0 = xTrainRaw.filter((_, i) => yTrainRaw[i] === 0);
  
  if (tClass1.length === 0 || tClass0.length === 0) {
    // If we only have one class after split (unlikely with stratification), fallback to raw
    tClass0.forEach(v => { xTrain.push(v); yTrain.push(0); });
    tClass1.forEach(v => { xTrain.push(v); yTrain.push(1); });
  } else {
    const targetSize = Math.max(tClass0.length, tClass1.length);
    for (let i = 0; i < targetSize; i++) {
      xTrain.push(tClass0[i % tClass0.length]);
      yTrain.push(0);
      xTrain.push(tClass1[i % tClass1.length]);
      yTrain.push(1);
    }
  }

  // Final shuffle of training set
  for (let i = xTrain.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [xTrain[i], xTrain[j]] = [xTrain[j], xTrain[i]];
    [yTrain[i], yTrain[j]] = [yTrain[j], yTrain[i]];
  }

  // Decision Tree Classifier from ml-cart
  // Tune: Depth 12 is usually enough for this many features, minNumSamples 2 to avoid leaf-per-point overfitting
  const classifier = new DecisionTreeClassifier({
    gainFunction: 'gini',
    maxDepth: 12,
    minNumSamples: 2
  });
  
  classifier.train(xTrain, yTrain);
  
  // Evaluate
  const predictions = classifier.predict(xTest);
  let tp = 0, tn = 0, fp = 0, fn = 0;
  
  for (let i = 0; i < predictions.length; i++) {
    if (predictions[i] === 1 && yTest[i] === 1) tp++;
    else if (predictions[i] === 0 && yTest[i] === 0) tn++;
    else if (predictions[i] === 1 && yTest[i] === 0) fp++;
    else if (predictions[i] === 0 && yTest[i] === 1) fn++;
  }
  
  const accuracy = (tp + tn) / predictions.length;
  const precision = tp / (tp + fp) || 0;
  const recall = tp / (tp + fn) || 0;
  const f1Score = (2 * precision * recall) / (precision + recall) || 0;
  
  return {
    model: classifier,
    metrics: {
      accuracy,
      precision,
      recall,
      f1Score,
      trainSize: xTrain.length,
      testSize: xTest.length
    } as ModelMetrics
  };
}
