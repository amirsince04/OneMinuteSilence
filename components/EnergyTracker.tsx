
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { SessionData } from '../types';

interface EnergyTrackerProps {
  history: SessionData[];
}

const EnergyTracker: React.FC<EnergyTrackerProps> = ({ history }) => {
  const data = history.map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    energy: h.energyLevel,
  }));

  if (history.length === 0) {
    return (
      <div className="p-8 text-center text-slate-400">
        Start your first session to track your energy frequency.
      </div>
    );
  }

  return (
    <div className="w-full h-64 mt-4">
      <h3 className="text-sm font-medium mb-4 text-slate-300 uppercase tracking-widest">Energy Frequency Tracker</h3>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
          <XAxis 
            dataKey="time" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#94a3b8', fontSize: 10 }}
          />
          <YAxis 
            hide 
            domain={[0, 100]} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#f8fafc' }}
            itemStyle={{ color: '#818cf8' }}
          />
          <Area 
            type="monotone" 
            dataKey="energy" 
            stroke="#818cf8" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorEnergy)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EnergyTracker;
