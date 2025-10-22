import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/ui/button';

const Settings = () => {
  const { t, i18n } = useTranslation();

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिन्दी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'te', name: 'తెలుగు' },
    { code: 'mr', name: 'मराठी' },
    { code: 'bn', name: 'বাংলা' },
  ];

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-4xl font-bold text-foreground">{t('settings.title')}</h1>
        </motion.div>

        <GlassCard hover={false}>
          <h2 className="mb-6 text-2xl font-semibold text-foreground">{t('settings.language')}</h2>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
            {languages.map((lang) => (
              <Button
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                variant={i18n.language === lang.code ? 'default' : 'outline'}
                className={
                  i18n.language === lang.code
                    ? 'bg-gradient-neon text-background font-semibold hover:shadow-neon'
                    : 'border-border hover:bg-secondary'
                }
              >
                {lang.name}
              </Button>
            ))}
          </div>
        </GlassCard>
      </div>
    </Layout>
  );
};

export default Settings;
