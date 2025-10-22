import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { TrendingUp, Loader2, MapPin, Scale } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { GlassCard } from '@/components/GlassCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fetchAllCommodityNames, fetchMarketPrices, MarketData, MarketPrice } from '@/services/marketService'; // Import MarketPrice
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// --- NEW HELPER FUNCTION: To calculate state averages ---
const calculateStateAverages = (prices: MarketPrice[]) => {
  if (!prices || prices.length === 0) return [];

  const stateData = new Map<string, { total: number; count: number }>();

  prices.forEach(item => {
    const currentState = stateData.get(item.state) || { total: 0, count: 0 };
    stateData.set(item.state, {
      total: currentState.total + item.price,
      count: currentState.count + 1,
    });
  });

  const averages = Array.from(stateData.entries()).map(([state, data]) => ({
    state,
    avgPrice: Math.round(data.total / data.count),
    count: data.count,
  }));

  // Sort by the number of markets (most data first) and take the top 4
  return averages.sort((a, b) => b.count - a.count).slice(0, 4);
};


const MarketPrices = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [commodityList, setCommodityList] = useState<string[]>([]);
  const [selectedCommodity, setSelectedCommodity] = useState<string>('');
  
  // --- NEW STATE: To store the calculated averages ---
  const [stateAverages, setStateAverages] = useState<{ state: string; avgPrice: number; count: number; }[]>([]);

  useEffect(() => {
    const loadCommodityList = async () => {
      setLoading(true);
      try {
        const names = await fetchAllCommodityNames();
        setCommodityList(names);
        if (names.length > 0) {
          setSelectedCommodity(names[0]);
        }
      } catch (error) {
        toast.error(t('marketPrices.fetchListError'));
      }
    };
    loadCommodityList();
  }, [t]);

  useEffect(() => {
    if (!selectedCommodity) {
      setLoading(false);
      return;
    }
    const handleFetchPrices = async () => {
      setLoading(true);
      setMarketData(null);
      setStateAverages([]); // Clear old averages
      try {
        const data = await fetchMarketPrices(selectedCommodity);
        setMarketData(data);
        
        // --- NEW: Calculate and set averages after fetching data ---
        if (data.prices) {
            const averages = calculateStateAverages(data.prices);
            setStateAverages(averages);
        }

      } catch (error) {
        toast.error(t('marketPrices.fetchError'));
      } finally {
        setLoading(false);
      }
    };
    handleFetchPrices();
  }, [selectedCommodity, t]);


  return (
    <Layout>
      <div className="space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="mb-2 text-4xl font-bold text-foreground">{t('marketPrices.title')}</h1>
          <p className="text-muted-foreground">{t('marketPrices.subtitle')}</p>
        </motion.div>

        <GlassCard hover={false}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1 w-full sm:w-auto">
              <label className="block text-sm font-medium text-foreground mb-2">{t('marketPrices.selectCrop')}</label>
              <Select value={selectedCommodity} onValueChange={setSelectedCommodity} disabled={commodityList.length === 0}>
                <SelectTrigger className="w-full sm:w-[280px] bg-secondary/50 border-border">
                  <SelectValue placeholder={t('marketPrices.selectCrop')} />
                </SelectTrigger>
                <SelectContent>
                  {commodityList.map((commodityName) => (
                    <SelectItem key={commodityName} value={commodityName}>{commodityName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </GlassCard>

        {loading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        )}
        
        {!loading && marketData && (
          <>
            {/* --- NEW: State-wise Average Price Card --- */}
            {stateAverages.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <GlassCard>
                  <div className="flex items-start gap-3 mb-6">
                     <div className="p-3 rounded-xl bg-primary/10">
                       <Scale className="h-6 w-6 text-primary" />
                     </div>
                     <div>
                       <h2 className="text-2xl font-bold text-foreground">{t('Average per state', { crop: selectedCommodity })}</h2>
                       <p className="text-sm text-muted-foreground">{t('')}</p>
                     </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stateAverages.map(item => (
                      <div key={item.state} className="p-4 rounded-lg bg-secondary/30 border border-border text-center">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <h3 className="text-lg font-semibold text-foreground">{item.state}</h3>
                        </div>
                        <p className="text-2xl font-bold text-primary">₹{item.avgPrice.toLocaleString('en-IN')}</p>
                        <p className="text-xs text-muted-foreground">{t('Per Quintil', { count: item.count })}</p>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </motion.div>
            )}

            {/* Price Chart */}
            {marketData.priceHistory && marketData.priceHistory.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <GlassCard>
                  <div className="flex items-start gap-3 mb-4">
                     <div className="p-3 rounded-xl bg-primary/10"><TrendingUp className="h-6 w-6 text-primary" /></div>
                     <div>
                       <h2 className="text-2xl font-bold text-foreground">{t('Price Change', { crop: selectedCommodity })}</h2>
                       <p className="text-sm text-muted-foreground">{t('Changes in the past 15 days')}</p>
                     </div>
                   </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={marketData.priceHistory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} />
                      <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: '12px' }} label={{ value: '₹ per Quintal', angle: -90, position: 'insideLeft', style: { fill: 'hsl(var(--muted-foreground))' } }} />
                      <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} formatter={(value: number) => [`₹${value}`, 'Price']} />
                      <Line type="monotone" dataKey="price" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))', r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </GlassCard>
              </motion.div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
};

export default MarketPrices;