import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Leaf, TrendingUp, Mic, Sparkles, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassCard } from '@/components/GlassCard';
import { Layout } from '@/components/Layout';
import { Button } from '@/components/ui/button';

const Index = () => {
  const { t } = useTranslation();

  const features = [
    {
      icon: Leaf,
      title: t('home.cropHealthCard'),
      desc: t('home.cropHealthDesc'),
      path: '/crop-health',
      color: 'from-primary to-primary/80',
    },
    {
      icon: TrendingUp,
      title: t('home.marketPricesCard'),
      desc: t('home.marketPricesDesc'),
      path: '/market-prices',
      color: 'from-amber-500 to-amber-600',
    },
    {
      icon: Mic,
      title: t('home.voiceAssistantCard'),
      desc: t('home.voiceAssistantDesc'),
      path: '/voice-assistant',
      color: 'from-blue-500 to-blue-600',
    },
  ];

  const scrollToFeatures = () => {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <Layout>
      <div className="space-y-20">
        {/* Hero Section */}
        <div className="relative min-h-[85vh] flex flex-col items-center justify-center overflow-hidden">
          {/* Animated background elements */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute top-1/4 right-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              rotate: [90, 0, 90],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute bottom-1/4 left-1/4 h-64 w-64 rounded-full bg-primary/10 blur-3xl"
          />

          <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8 px-4">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 backdrop-blur-sm">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Powered by AI Technology</span>
              </div>
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <h1 className="text-6xl md:text-7xl lg:text-8xl font-bold text-foreground leading-tight mb-6">
                {t('home.welcome')}
              </h1>
            </motion.div>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto"
            >
              {t('home.subtitle')}
            </motion.p>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-base md:text-lg text-muted-foreground/80 max-w-2xl mx-auto leading-relaxed"
            >
              Empowering Indian farmers with cutting-edge artificial intelligence for crop disease detection,
              real-time market insights, and multilingual voice assistance. Transform your farming with
              technology that speaks your language.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
            >
              <Link to="/crop-health">
                <Button className="h-12 px-8 bg-gradient-neon text-background font-semibold hover:shadow-neon text-base">
                  Start Diagnosis
                  <Leaf className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button
                onClick={scrollToFeatures}
                variant="outline"
                className="h-12 px-8 border-primary/30 hover:border-primary hover:bg-primary/10 text-base"
              >
                Explore Features
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto"
            >
              <div className="space-y-1">
                <div className="text-3xl md:text-4xl font-bold text-primary">6+</div>
                <div className="text-sm text-muted-foreground">Languages</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl md:text-4xl font-bold text-primary">AI</div>
                <div className="text-sm text-muted-foreground">Powered</div>
              </div>
              <div className="space-y-1">
                <div className="text-3xl md:text-4xl font-bold text-primary">24/7</div>
                <div className="text-sm text-muted-foreground">Available</div>
              </div>
            </motion.div>

            {/* Scroll Indicator */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.4 }}
              className="pt-8"
            >
              <motion.button
                onClick={scrollToFeatures}
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <ChevronDown className="h-8 w-8" />
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Feature Cards */}
        <div id="features" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link to={feature.path}>
                <GlassCard className="group cursor-pointer">
                  <div
                    className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color}`}
                  >
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="mb-2 text-2xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </GlassCard>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Index;
