'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '../../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, TrendingUp, Newspaper, Clock, DollarSign, Wallet, Percent, LineChart } from 'lucide-react';

// --- MOCK DATA (Replace with API data) ---
const summaryData = {
    totalInvestment: 5_00_000.00,
    daysChange: 12_550.75,
    totalProfitLoss: 75_640.25,
    totalReturnValue: 5_75_640.25,
};

const indicesData = [
    { name: "NIFTY 50", value: "23,567.00", change: "+0.78%", isUp: true },
    { name: "SENSEX", value: "77,341.08", change: "+0.40%", isUp: true },
    { name: "BANK NIFTY", value: "51,703.95", change: "-0.11%", isUp: false },
    { name: "NIFTY IT", value: "34,501.10", change: "-1.25%", isUp: false },
    { name: "NIFTY AUTO", value: "25,123.45", change: "+1.10%", isUp: true },
    { name: "NIFTY PHARMA", value: "19,876.54", change: "+0.95%", isUp: true },
];

const trendingStocksData = {
    gainers: [
        { symbol: "TATAMOTORS", price: "985.50", change: "+4.5%", isUp: true },
        { symbol: "ZOMATO", price: "190.20", change: "+3.8%", isUp: true },
        { symbol: "BEL", price: "305.70", change: "+3.2%", isUp: true },
    ],
    losers: [
        { symbol: "INFY", price: "1480.00", change: "-2.1%", isUp: false },
        { symbol: "HDFCBANK", price: "1650.40", change: "-1.8%", isUp: false },
        { symbol: "TCS", price: "3810.90", change: "-1.5%", isUp: false },
    ],
};

const portfolioData = [
    { name: "Reliance Industries", qty: 50, price: 2950.75, change: "+1.2%", value: 147537.50, gl: 22537.50 },
    { name: "Tata Consultancy", qty: 30, price: 3810.90, change: "-1.5%", value: 114327.00, gl: -4173.00 },
    { name: "Adani Power", qty: 100, price: 748.55, change: "+3.83%", value: 74855.00, gl: 14855.00 },
];

const watchlistData = ["SBIN", "ICICIBANK", "ASIANPAINT", "BAJFINANCE"];

const aiRecsData = [
    { symbol: "ONGC", signal: "Buy", predictionChart: [30, 40, 35, 50, 49, 60, 70] },
    { symbol: "WIPRO", signal: "Hold", predictionChart: [50, 52, 51, 53, 52, 55, 54] },
    { symbol: "ITC", signal: "Sell", predictionChart: [80, 75, 78, 72, 70, 65, 60] },
];

const newsData = [
    { source: "MoneyControl", title: "RBI keeps repo rate unchanged, GDP forecast retained." },
    { source: "Livemint", title: "SEBI introduces new framework for SME listing." },
    { source: "ET Now", title: "IT sector faces headwinds amidst global uncertainty." },
];

const activityLogData = [
    { type: "Buy", stock: "RELIANCE", qty: 10, value: 29500.00 },
    { type: "Sell", stock: "TCS", qty: 5, value: 19500.00 },
    { type: "Buy", stock: "ADANIPOWER", qty: 50, value: 35000.00 },
];

// --- HELPER FUNCTION (Moved here to be accessible by all components in this file) ---
const formatCurrency = (value) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);


// --- Reusable Sparkline Chart Component ---
const SparklineChart = ({ data, isUp }) => (
    <svg width="100" height="40" viewBox="0 0 100 40">
        <path
            d={`M 0 ${40 - data[0]} L 20 ${40 - data[1]} L 40 ${40 - data[2]} L 60 ${40 - data[3]} L 80 ${40 - data[4]} L 100 ${40 - data[5]}`}
            stroke={isUp ? "#22c55e" : "#ef4444"}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
        />
    </svg>
);


// --- Main Dashboard Component ---
export default function DashboardPage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            if (currentUser) {
                setUser(currentUser);
            } else {
                router.push('/login');
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, [router]);

    if (loading || !user) {
        return <div className="flex h-screen items-center justify-center bg-black text-white">Loading...</div>;
    }

    const sectionVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: (i) => ({
            opacity: 1,
            y: 0,
            transition: {
                delay: i * 0.1,
                duration: 0.5,
            },
        }),
    };

    return (
        <div className="min-h-screen bg-black text-gray-200 p-4 sm:p-6 lg:p-8 font-sans">
            <div className="max-w-screen-2xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-white">Dashboard</h1>
                    <p className="text-gray-400">Welcome back, {user.displayName || user.email}</p>
                </header>
                
                {/* --- Main Grid Layout --- */}
                <div className="grid grid-cols-12 gap-6">

                    {/* Left Column */}
                    <div className="col-span-12 lg:col-span-9 space-y-6">
                        {/* Summary Cards */}
                        <motion.div custom={0} initial="hidden" animate="visible" variants={sectionVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <SummaryCard icon={<Wallet />} title="Total Investment" value={formatCurrency(summaryData.totalInvestment)} />
                            <SummaryCard icon={<Percent />} title="Day's Change" value={formatCurrency(summaryData.daysChange)} isPositive={summaryData.daysChange > 0} />
                            <SummaryCard icon={<TrendingUp />} title="Total Profit/Loss" value={formatCurrency(summaryData.totalProfitLoss)} isPositive={summaryData.totalProfitLoss > 0} />
                            <SummaryCard icon={<DollarSign />} title="Total Return Value" value={formatCurrency(summaryData.totalReturnValue)} />
                        </motion.div>

                        {/* Indian Indices */}
                        <motion.div custom={1} initial="hidden" animate="visible" variants={sectionVariants}>
                            <IndicesTicker />
                        </motion.div>

                        {/* Portfolio & Trending Stocks */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                            <motion.div custom={2} initial="hidden" animate="visible" variants={sectionVariants} className="xl:col-span-2">
                                <PortfolioOverview />
                            </motion.div>
                            <motion.div custom={3} initial="hidden" animate="visible" variants={sectionVariants}>
                                <TrendingStocks />
                            </motion.div>
                        </div>
                         
                        {/* AI Recs & News */}
                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                           <motion.div custom={4} initial="hidden" animate="visible" variants={sectionVariants} className="xl:col-span-2">
                                <AIRecommendations />
                           </motion.div>
                            <motion.div custom={5} initial="hidden" animate="visible" variants={sectionVariants}>
                                <MarketNews />
                            </motion.div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="col-span-12 lg:col-span-3 space-y-6">
                        <motion.div custom={6} initial="hidden" animate="visible" variants={sectionVariants}>
                            <Watchlist />
                        </motion.div>
                        <motion.div custom={7} initial="hidden" animate="visible" variants={sectionVariants}>
                            <ActivityLog />
                        </motion.div>
                    </div>

                </div>
            </div>
        </div>
    );
}

// --- Sub-Components ---

const Card = ({ children, className = "" }) => (
    <div className={`bg-gray-900 border border-gray-800 rounded-xl p-4 sm:p-6 ${className}`}>
        {children}
    </div>
);

const SummaryCard = ({ icon, title, value, isPositive }) => (
    <Card>
        <div className="flex items-center text-gray-400 mb-2">
            {icon}
            <h3 className="text-sm font-medium ml-2">{title}</h3>
        </div>
        <p className={`text-2xl font-semibold text-white ${isPositive === true ? 'text-green-500' : isPositive === false ? 'text-red-500' : ''}`}>{value}</p>
    </Card>
);

const IndicesTicker = () => (
    <div className="relative w-full overflow-hidden bg-gray-900 border border-gray-800 rounded-xl p-4">
        <div className="flex animate-marquee whitespace-nowrap">
            {indicesData.concat(indicesData).map((item, index) => (
                <div key={index} className="mx-6 flex items-center">
                    <p className="font-semibold text-white">{item.name}</p>
                    <p className="text-sm ml-2 text-gray-300">{item.value}</p>
                    <p className={`text-sm font-bold ml-2 ${item.isUp ? 'text-green-500' : 'text-red-500'}`}>{item.change}</p>
                </div>
            ))}
        </div>
        <style jsx>{`
            @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
            .animate-marquee { animation: marquee 30s linear infinite; }
        `}</style>
    </div>
);

const TrendingStocks = () => {
    const [activeTab, setActiveTab] = useState('gainers');
    return (
        <Card className="h-full">
            <h3 className="font-bold text-white mb-4">Trending Stocks</h3>
            <div className="flex border-b border-gray-700 mb-4">
                <button onClick={() => setActiveTab('gainers')} className={`py-2 px-4 text-sm ${activeTab === 'gainers' ? 'border-b-2 border-green-500 text-white' : 'text-gray-400'}`}>Top Gainers</button>
                <button onClick={() => setActiveTab('losers')} className={`py-2 px-4 text-sm ${activeTab === 'losers' ? 'border-b-2 border-red-500 text-white' : 'text-gray-400'}`}>Top Losers</button>
            </div>
            <div className="space-y-4">
                {(activeTab === 'gainers' ? trendingStocksData.gainers : trendingStocksData.losers).map(stock => (
                    <div key={stock.symbol} className="flex justify-between items-center">
                        <div>
                            <p className="font-semibold text-white">{stock.symbol}</p>
                            <p className="text-sm text-gray-400">{stock.price}</p>
                        </div>
                        <SparklineChart data={[10, 20, 15, 30, 25, 35]} isUp={stock.isUp} />
                        <span className={`font-bold px-2 py-1 text-sm rounded-md ${stock.isUp ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>{stock.change}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};

const PortfolioOverview = () => (
    <Card>
        <h3 className="font-bold text-white mb-4">Portfolio Overview</h3>
        <table className="w-full text-left text-sm">
            <thead className="text-gray-400 border-b border-gray-700">
                <tr>
                    <th className="p-2">Name</th>
                    <th className="p-2">Qty</th>
                    <th className="p-2">Price</th>
                    <th className="p-2">Change</th>
                    <th className="p-2">Value</th>
                    <th className="p-2">G/L</th>
                </tr>
            </thead>
            <tbody>
                {portfolioData.map(stock => (
                    <tr key={stock.name} className="border-b border-gray-800">
                        <td className="p-2 text-white font-medium">{stock.name}</td>
                        <td className="p-2">{stock.qty}</td>
                        <td className="p-2">{stock.price}</td>
                        <td className={stock.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}>{stock.change}</td>
                        <td className="p-2">{new Intl.NumberFormat('en-IN').format(stock.value)}</td>
                        <td className={stock.gl > 0 ? 'text-green-500' : 'text-red-500'}>{new Intl.NumberFormat('en-IN').format(stock.gl)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </Card>
);

const Watchlist = () => (
    <Card>
        <h3 className="font-bold text-white mb-4">Watchlist</h3>
        <ul className="space-y-2">
            {watchlistData.map(symbol => (
                <li key={symbol} className="flex justify-between items-center bg-gray-800/50 p-2 rounded-md">
                    <span className="font-medium text-white">{symbol}</span>
                    <button className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded">Trade</button>
                </li>
            ))}
        </ul>
    </Card>
);

const AIRecommendations = () => (
    <Card>
        <h3 className="font-bold text-white mb-4">AI Recommendations</h3>
        <div className="space-y-4">
            {aiRecsData.map(rec => (
                 <div key={rec.symbol} className="flex items-center justify-between p-2 bg-gray-800/50 rounded-lg">
                     <span className="font-bold text-lg text-white">{rec.symbol}</span>
                     <LineChart className="w-24 h-10 text-gray-500" />
                     <span className={`px-3 py-1 text-sm font-bold rounded-full ${rec.signal === 'Buy' ? 'bg-green-500/20 text-green-400' : rec.signal === 'Sell' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{rec.signal}</span>
                 </div>
            ))}
        </div>
    </Card>
);

const MarketNews = () => (
    <Card>
        <h3 className="font-bold text-white mb-4">Market News</h3>
        <ul className="space-y-3">
            {newsData.map((item, index) => (
                <li key={index} className="text-sm border-b border-gray-800 pb-2 last:border-0">
                    <p className="text-white hover:text-green-400 cursor-pointer">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.source}</p>
                </li>
            ))}
        </ul>
    </Card>
);

const ActivityLog = () => (
    <Card>
        <h3 className="font-bold text-white mb-4">Activity Log</h3>
        <ul className="space-y-3">
            {activityLogData.map((item, index) => (
                <li key={index} className="flex justify-between items-center text-sm">
                    <div>
                        <span className={`font-bold ${item.type === 'Buy' ? 'text-green-500' : 'text-red-500'}`}>{item.type}</span>
                        <span className="ml-2 text-white">{item.stock}</span>
                        <span className="text-gray-400"> x{item.qty}</span>
                    </div>
                    <span className="text-gray-300">{formatCurrency(item.value)}</span>
                </li>
            ))}
        </ul>
    </Card>
);

