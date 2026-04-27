import React, { useState, useMemo, useCallback } from 'react';

// --- STYLES ---
const styles = {
  app: {
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    backgroundColor: '#0e0817',
    color: '#e2e8f0',
    minHeight: '100vh',
    padding: '48px',
  },
  mainContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '48px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(192, 132, 252, 0.1)',
    paddingBottom: '24px',
  },
  headerTitle: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#c084fc',
    letterSpacing: '1px'
  },
  portfolioSummary: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '16px',
    padding: '32px',
    border: '1px solid rgba(192, 132, 252, 0.1)',
  },
  portfolioBalance: {
    fontSize: '3rem',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  portfolioChange: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '1.25rem',
  },
  positiveChange: {
    color: '#4ade80',
  },
  negativeChange: {
    color: '#f87171',
  },
  assetsContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: '16px',
    padding: '32px',
    border: '1px solid rgba(192, 132, 252, 0.1)',
  },
  assetsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  assetsTitle: {
    fontSize: '1.5rem',
    fontWeight: '600',
  },
  timeframeSelector: {
    display: 'flex',
    gap: '8px',
    backgroundColor: 'rgba(14, 8, 23, 0.8)',
    padding: '6px',
    borderRadius: '8px',
  },
  timeframeButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    backgroundColor: 'transparent',
    color: '#a0aec0',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'all 0.2s ease',
  },
  timeframeButtonSelected: {
    backgroundColor: 'rgba(192, 132, 252, 0.2)',
    color: '#c084fc',
  },
  assetTable: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  assetTableHeader: {
    textAlign: 'left',
    color: '#a0aec0',
    fontSize: '0.875rem',
    fontWeight: '500',
    borderBottom: '1px solid rgba(192, 132, 252, 0.1)',
  },
  tableHeaderCell: {
    padding: '16px 0',
  },
  assetRow: {
    borderBottom: '1px solid rgba(192, 132, 252, 0.1)',
    transition: 'background-color 0.2s ease',
  },
  assetRowHover: {
    backgroundColor: 'rgba(192, 132, 252, 0.05)',
  },
  assetCell: {
    padding: '24px 0',
  },
  assetNameContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  },
  assetLogo: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
  },
  assetInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  assetName: {
    fontSize: '1.125rem',
    fontWeight: '600',
  },
  assetSymbol: {
    color: '#a0aec0',
    fontSize: '0.875rem',
  },
  price: {
    fontSize: '1.125rem',
    fontWeight: '500',
  },
  chartContainer: {
    width: '150px',
    height: '50px',
  },
};

// --- HELPER FUNCTIONS ---
const generatePriceHistory = (points = 30, base = 100, volatility = 0.02) => {
  let price = base;
  const history = [price];
  for (let i = 0; i < points - 1; i++) {
    const change = (Math.random() - 0.495) * price * volatility;
    price += change;
    if (price < 0) price = 0;
    history.push(price);
  }
  return history;
};

const initialAssets = [
  {
    name: 'Bitcoin',
    symbol: 'BTC',
    logoColor: '#f7931a',
    price: 68123.45,
    change24h: 2.34,
    data7d: generatePriceHistory(30, 68123.45, 0.03),
    data24h: generatePriceHistory(30, 68123.45, 0.015),
  },
  {
    name: 'Ethereum',
    symbol: 'ETH',
    logoColor: '#627eea',
    price: 3567.89,
    change24h: -1.12,
    data7d: generatePriceHistory(30, 3567.89, 0.04),
    data24h: generatePriceHistory(30, 3567.89, 0.02),
  },
  {
    name: 'Solana',
    symbol: 'SOL',
    logoColor: '#9945ff',
    price: 165.21,
    change24h: 5.89,
    data7d: generatePriceHistory(30, 165.21, 0.08),
    data24h: generatePriceHistory(30, 165.21, 0.04),
  },
  {
    name: 'Cardano',
    symbol: 'ADA',
    logoColor: '#0033ad',
    price: 0.45,
    change24h: -0.55,
    data7d: generatePriceHistory(30, 0.45, 0.06),
    data24h: generatePriceHistory(30, 0.45, 0.03),
  },
  {
    name: 'Avalanche',
    symbol: 'AVAX',
    logoColor: '#e84142',
    price: 35.78,
    change24h: 4.20,
    data7d: generatePriceHistory(30, 35.78, 0.1),
    data24h: generatePriceHistory(30, 35.78, 0.05),
  },
];

// --- COMPONENTS ---

const SparklineChart = ({ data, color = '#c084fc', width = 150, height = 50 }) => {
  if (!data || data.length < 2) return <div style={{width, height}} />;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;
  
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const pathD = `M ${points}`;
  
  const areaPathD = `${pathD} L ${width},${height} L 0,${height} Z`;

  const uniqueId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={uniqueId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPathD} fill={`url(#${uniqueId})`} stroke="none" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={width} cy={data[data.length-1]} r="3" fill={color} />
    </svg>
  );
};


const AssetRow = ({ asset, timeframe }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isPositive = asset.change24h >= 0;
  const priceData = timeframe === '24h' ? asset.data24h : asset.data7d;

  return (
    <tr
      style={{ ...styles.assetRow, ...(isHovered ? styles.assetRowHover : {}) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <td style={styles.assetCell}>
        <div style={styles.assetNameContainer}>
          <div style={{ ...styles.assetLogo, backgroundColor: asset.logoColor }}>{asset.symbol[0]}</div>
          <div style={styles.assetInfo}>
            <span style={styles.assetName}>{asset.name}</span>
            <span style={styles.assetSymbol}>{asset.symbol}</span>
          </div>
        </div>
      </td>
      <td style={{...styles.assetCell, ...styles.price}}>
        ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </td>
      <td style={styles.assetCell}>
        <div style={isPositive ? styles.positiveChange : styles.negativeChange}>
          {isPositive ? '▲' : '▼'} {Math.abs(asset.change24h).toFixed(2)}%
        </div>
      </td>
      <td style={styles.assetCell}>
        <div style={styles.chartContainer}>
           <SparklineChart data={priceData} color={isPositive ? '#4ade80' : '#f87171'} />
        </div>
      </td>
    </tr>
  );
};


export default function App() {
  const [assets] = useState(initialAssets);
  const [timeframe, setTimeframe] = useState('7d');

  const portfolioValue = useMemo(() => {
    // In a real app, this would be assets * user holdings
    return assets.reduce((sum, asset) => sum + asset.price, 0) * 5; // Mock multiplier
  }, [assets]);
  
  const portfolioChange = useMemo(() => {
    // In a real app, this would be a weighted average
    const totalChange = assets.reduce((sum, asset) => sum + asset.change24h, 0);
    return totalChange / assets.length;
  }, [assets]);

  const isPortfolioPositive = portfolioChange >= 0;

  const TimeframeSelector = useCallback(() => (
    <div style={styles.timeframeSelector}>
      {['24h', '7d'].map((t) => (
        <button
          key={t}
          style={{
            ...styles.timeframeButton,
            ...(timeframe === t ? styles.timeframeButtonSelected : {}),
          }}
          onClick={() => setTimeframe(t)}
        >
          {t.toUpperCase()}
        </button>
      ))}
    </div>
  ), [timeframe]);

  return (
    <div style={styles.app}>
      <div style={styles.mainContainer}>
        <header style={styles.header}>
          <h1 style={styles.headerTitle}>CodeZero/Dash</h1>
        </header>

        <section style={styles.portfolioSummary}>
          <p style={{ color: '#a0aec0', fontSize: '1rem', marginBottom: '8px' }}>Total Balance</p>
          <h2 style={styles.portfolioBalance}>
            ${portfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <div style={{ ...styles.portfolioChange, ...(isPortfolioPositive ? styles.positiveChange : styles.negativeChange) }}>
            <span>{isPortfolioPositive ? '▲' : '▼'} {Math.abs(portfolioChange).toFixed(2)}%</span>
            <span style={{ color: '#a0aec0', fontSize: '1rem' }}>vs last 24h</span>
          </div>
        </section>

        <section style={styles.assetsContainer}>
          <div style={styles.assetsHeader}>
            <h3 style={styles.assetsTitle}>My Assets</h3>
            <TimeframeSelector />
          </div>
          <table style={styles.assetTable}>
            <thead>
              <tr style={styles.assetTableHeader}>
                <th style={{...styles.tableHeaderCell, width: '30%'}}>Asset</th>
                <th style={{...styles.tableHeaderCell, width: '25%'}}>Price</th>
                <th style={{...styles.tableHeaderCell, width: '20%'}}>Change (24h)</th>
                <th style={{...styles.tableHeaderCell, width: '25%'}}>Chart (7d)</th>
              </tr>
            </thead>
            <tbody>
              {assets.map(asset => (
                <AssetRow key={asset.symbol} asset={asset} timeframe={timeframe} />
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}