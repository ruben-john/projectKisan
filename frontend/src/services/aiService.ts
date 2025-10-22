// This interface remains the same as it's what your component needs.
export interface DiseaseDetectionResult {
  disease_name: string;
  confidence: number;
  severity: string;
  remedy: string;
}

interface ApiPredictionResponse {
  prediction: string;
  confidence: string; 
  error?: string;
}

/**
 * @param diseaseName The name of the detected disease from the API.
 * @returns An object with severity and remedy information.
 */
const getDiseaseDetails = (diseaseName: string): { severity: string; remedy: string } => {
  const remedies: { [key: string]: { severity: string; remedy: string } } = {
    'Healthy': {
      severity: 'N/A',
      remedy: 'The plant appears to be in good health. Continue with standard care and monitoring.'
    },
    'Disease': {
      severity: 'High',
      remedy: 'Apply a copper-based or sulfur-based fungicide. Ensure leaves are dry and there is good air circulation. Remove and destroy infected plant matter.'
    },
    // Add other potential diseases here...
  };

  // Return specific details if found, otherwise return a generic message.
  return remedies[diseaseName] || {
    severity: 'Unknown',
    remedy: 'The condition has been identified, but for specific treatment advice, please consult a local agricultural expert.'
  };
};

/**
 * @param imageFile The image file selected by the user.
 * @returns A promise that resolves with the formatted DiseaseDetectionResult.
 */
export const detectCropDisease = async (imageFile: File): Promise<DiseaseDetectionResult> => {
  const API_URL = 'http://127.0.0.1:8000/predict';

  const formData = new FormData();
  formData.append('file', imageFile);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      body: formData,
    });

    const result: ApiPredictionResponse = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Analysis failed due to a server error.');
    }
    const confidenceValue = parseFloat(result.confidence.replace('%', '')) / 100;
    
    const details = getDiseaseDetails(result.prediction);
    const detectionResult: DiseaseDetectionResult = {
      disease_name: result.prediction, 
      confidence: confidenceValue,
      severity: details.severity,
      remedy: details.remedy,
    };

    return detectionResult;

  } catch (error) {
    console.error('AI Service Error:', error);
    throw error;
  }
};