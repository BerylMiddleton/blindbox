"use client";

import { Stats } from "@/hooks/useBlindBox";

interface StatsPanelProps {
  stats: Stats;
}

export const StatsPanel = ({ stats }: StatsPanelProps) => {
  const totalBoxes = Number(stats.totalSold);
  const openedBoxes = Number(stats.totalOpened);
  const openRate = totalBoxes > 0 ? (openedBoxes / totalBoxes * 100).toFixed(1) : "0";

  const tierStats = [
    { name: "Common", count: Number(stats.commonCount), color: "text-gray-400", bg: "bg-gray-500" },
    { name: "Rare", count: Number(stats.rareCount), color: "text-blue-400", bg: "bg-blue-500" },
    { name: "Epic", count: Number(stats.epicCount), color: "text-purple-400", bg: "bg-purple-500" },
    { name: "Legendary", count: Number(stats.legendaryCount), color: "text-yellow-400", bg: "bg-yellow-500" },
  ];

  return (
    <div className="stats-card">
      <h3 className="font-semibold text-white text-lg mb-4">Global Statistics</h3>
      
      {/* 总体统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{totalBoxes.toLocaleString()}</div>
          <div className="text-sm text-gray-400">Total Sold</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{openedBoxes.toLocaleString()}</div>
          <div className="text-sm text-gray-400">Opened</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{openRate}%</div>
          <div className="text-sm text-gray-400">Open Rate</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-white">{(totalBoxes - openedBoxes).toLocaleString()}</div>
          <div className="text-sm text-gray-400">Unopened</div>
        </div>
      </div>

      {/* 稀有度分布 */}
      <div>
        <h4 className="text-white font-semibold mb-3">Rarity Distribution</h4>
        <div className="space-y-3">
          {tierStats.map((tier) => {
            const percentage = openedBoxes > 0 ? (tier.count / openedBoxes * 100).toFixed(1) : "0";
            const width = openedBoxes > 0 ? (tier.count / openedBoxes * 100) : 0;
            
            return (
              <div key={tier.name} className="space-y-1">
                <div className="flex justify-between items-center">
                  <span className={`font-medium ${tier.color}`}>{tier.name}</span>
                  <span className="text-white text-sm">
                    {tier.count} ({percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`${tier.bg} h-2 rounded-full transition-all duration-500 ease-out`}
                    style={{ width: `${Math.min(width, 100)}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 稀有度概率提示 */}
      <div className="mt-6 p-4 bg-black/20 rounded-lg">
        <h5 className="text-white font-medium mb-2">Expected Probabilities</h5>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div className="text-center">
            <div className="text-gray-400">Common</div>
            <div className="text-white font-mono">70%</div>
          </div>
          <div className="text-center">
            <div className="text-blue-400">Rare</div>
            <div className="text-white font-mono">20%</div>
          </div>
          <div className="text-center">
            <div className="text-purple-400">Epic</div>
            <div className="text-white font-mono">9%</div>
          </div>
          <div className="text-center">
            <div className="text-yellow-400">Legendary</div>
            <div className="text-white font-mono">1%</div>
          </div>
        </div>
      </div>
    </div>
  );
};
