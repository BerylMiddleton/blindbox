"use client";

import { RewardConfig } from "@/hooks/useBlindBox";

interface RewardConfigPanelProps {
  configs: RewardConfig[];
}

const tierNames = ["Common", "Rare", "Epic", "Legendary"];
const tierColors = ["text-gray-400", "text-blue-400", "text-purple-400", "text-yellow-400"];

export const RewardConfigPanel = ({ configs }: RewardConfigPanelProps) => {
  if (!configs || configs.length === 0) {
    return (
      <div className="stats-card">
        <h3 className="font-semibold text-white text-lg mb-4">Reward Configuration</h3>
        <div className="text-center py-8">
          <div className="text-gray-400">Loading reward configurations...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="stats-card">
      <h3 className="font-semibold text-white text-lg mb-4">Reward Configuration</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {configs.map((config, index) => {
          const tierName = tierNames[index] || `Tier ${index}`;
          const tierColor = tierColors[index] || "text-gray-400";
          const probability = Number(config.probability) / 100; // 转换为百分比
          const minReward = Number(config.minAmount) / 1e18;
          const maxReward = Number(config.maxAmount) / 1e18;

          return (
            <div key={index} className="bg-black/20 rounded-lg p-4 border border-white/10">
              <div className="text-center mb-3">
                <h4 className={`font-bold text-lg ${tierColor}`}>{tierName}</h4>
                <div className="text-2xl mb-1">
                  {index === 0 && "📦"} {/* Common */}
                  {index === 1 && "💎"} {/* Rare */}
                  {index === 2 && "👑"} {/* Epic */}
                  {index === 3 && "🏆"} {/* Legendary */}
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Probability:</span>
                  <span className="text-white font-mono">{probability}%</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-300">Min Reward:</span>
                  <span className="text-white font-mono">{minReward} ETH</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-300">Max Reward:</span>
                  <span className="text-white font-mono">{maxReward} ETH</span>
                </div>

                {minReward !== maxReward && (
                  <div className="flex justify-between">
                    <span className="text-gray-300">Avg Reward:</span>
                    <span className="text-white font-mono">{((minReward + maxReward) / 2).toFixed(4)} ETH</span>
                  </div>
                )}
              </div>

              {/* 概率可视化条 */}
              <div className="mt-3">
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ease-out ${
                      index === 0 ? 'bg-gray-500' :
                      index === 1 ? 'bg-blue-500' :
                      index === 2 ? 'bg-purple-500' :
                      'bg-yellow-500'
                    }`}
                    style={{ width: `${Math.min(probability, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 说明文字 */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0 text-blue-400 mt-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="text-sm">
            <p className="text-blue-300 font-medium mb-1">How it works:</p>
            <p className="text-gray-300">
              Each box uses FHEVM's encrypted random number generation to fairly determine rewards. 
              The actual reward amount within each tier's range is also randomly determined using the same secure process.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
