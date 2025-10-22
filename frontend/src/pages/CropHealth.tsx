import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Upload, Camera, Loader2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { detectCropDisease, DiseaseDetectionResult } from '@/services/aiService';
import { toast } from 'sonner';

const CropHealth = () => {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DiseaseDetectionResult | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      toast.error('Please select an image first');
      return;
    }

    setAnalyzing(true);
    try {
      const detectionResult = await detectCropDisease(selectedImage);
      setResult(detectionResult);
      toast.success('Analysis complete!');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-4xl font-bold text-foreground">{t('cropHealth.title')}</h1>
        </motion.div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Upload Section */}
          <GlassCard hover={false}>
            <h2 className="mb-4 text-xl font-semibold text-foreground">{t('cropHealth.uploadLabel')}</h2>
            
            <label className="group relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/20 transition-all hover:border-primary hover:bg-secondary/40">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageChange}
                className="hidden"
              />
              {preview ? (
                <img src={preview} alt="Preview" className="h-full w-full rounded-xl object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                  <div className="flex gap-4">
                    <Upload className="h-10 w-10 group-hover:text-primary transition-colors" />
                    <Camera className="h-10 w-10 group-hover:text-primary transition-colors" />
                  </div>
                  <p className="text-center font-medium">{t('cropHealth.dragDrop')}</p>
                </div>
              )}
            </label>

            <Button
              onClick={handleAnalyze}
              disabled={!selectedImage || analyzing}
              className="mt-6 w-full bg-gradient-neon text-background font-semibold hover:shadow-neon"
            >
              {analyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('cropHealth.analyzing')}
                </>
              ) : (
                t('cropHealth.analyzeBtn')
              )}
            </Button>
          </GlassCard>

          {/* Results Section */}
          {result && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <GlassCard hover={false}>
                <h2 className="mb-6 text-xl font-semibold text-foreground">{t('cropHealth.results')}</h2>
                
                <div className="space-y-4">
                  <div className="rounded-xl bg-secondary/50 p-4">
                    <p className="mb-1 text-sm text-muted-foreground">{t('cropHealth.diseaseName')}</p>
                    <p className="text-2xl font-bold text-primary">{result.disease_name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-secondary/50 p-4">
                      <p className="mb-1 text-sm text-muted-foreground">{t('cropHealth.confidence')}</p>
                      <p className="text-xl font-bold text-foreground">{(result.confidence * 100).toFixed(1)}%</p>
                    </div>

                    <div className="rounded-xl bg-secondary/50 p-4">
                      <p className="mb-1 text-sm text-muted-foreground">{t('cropHealth.severity')}</p>
                      <p className="text-xl font-bold text-foreground">{result.severity}</p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-secondary/50 p-4">
                    <p className="mb-2 text-sm font-semibold text-muted-foreground">{t('cropHealth.remedy')}</p>
                    <p className="text-foreground">{result.remedy}</p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CropHealth;
