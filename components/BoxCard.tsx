"use client";

import { useEffect, useState } from "react";
import { BoxInfo } from "@/hooks/useBlindBox";

interface BoxCardProps {
  tokenId: bigint;
  blindBox: any; // useBlindBox return type
}

const tierNames = ["Common", "Rare", "Epic", "Legendary"];
const tierColors = {
  0: "from-gray-400 to-gray-600", // Common
  1: "from-blue-400 to-blue-600", // Rare  
  2: "from-purple-500 to-purple-700", // Epic
  3: "from-yellow-400 to-orange-500", // Legendary
};

const tierGlows = {
  0: "shadow-gray-500/50", // Common
  1: "shadow-blue-500/50", // Rare
  2: "shadow-purple-500/50", // Epic
  3: "shadow-yellow-500/50", // Legendary
};

export const BoxCard = ({ tokenId, blindBox }: BoxCardProps) => {
  const [boxInfo, setBoxInfo] = useState<BoxInfo | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpening, setIsOpening] = useState(false);

  // 获取盒子信息
  useEffect(() => {
    const fetchBoxInfo = async () => {
      setIsLoading(true);
      try {
        const info = await blindBox.getBoxInfo(tokenId);
        setBoxInfo(info);
      } catch (error) {
        console.error("Failed to fetch box info:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBoxInfo();
  }, [tokenId, blindBox, blindBox.refreshCounter]);

  // 开启盒子动画
  const handleOpenBox = async () => {
    setIsOpening(true);
    try {
      await blindBox.openBox(tokenId);
      // 重新获取盒子信息
      const info = await blindBox.getBoxInfo(tokenId);
      setBoxInfo(info);
    } catch (error) {
      console.error("Failed to open box:", error);
    } finally {
      setIsOpening(false);
    }
  };

  // 领取奖励
  const handleClaimReward = async () => {
    try {
      await blindBox.claimReward(tokenId);
      // 重新获取盒子信息
      const info = await blindBox.getBoxInfo(tokenId);
      setBoxInfo(info);
    } catch (error) {
      console.error("Failed to claim reward:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="box-card animate-pulse">
        <div className="h-48 bg-gray-700 rounded-lg mb-4"></div>
        <div className="h-4 bg-gray-700 rounded mb-2"></div>
        <div className="h-4 bg-gray-700 rounded w-2/3"></div>
      </div>
    );
  }

  if (!boxInfo) {
    return (
      <div className="box-card bg-red-500/20 border border-red-500/30">
        <div className="text-center py-8">
          <p className="text-red-400">Failed to load box info</p>
        </div>
      </div>
    );
  }

  const isOpened = boxInfo.status === 1;
  const tierColor = tierColors[boxInfo.rewardTier as keyof typeof tierColors] || tierColors[0];
  const tierGlow = tierGlows[boxInfo.rewardTier as keyof typeof tierGlows] || tierGlows[0];

  return (
    <div className={`
      relative rounded-xl p-6 shadow-lg transform transition-all duration-300 hover:scale-105
      ${isOpened 
        ? `bg-gradient-to-br ${tierColor} ${tierGlow} shadow-2xl` 
        : 'bg-gradient-to-br from-gray-700 to-gray-900 border-2 border-dashed border-gray-500'
      }
      ${isOpening ? 'animate-pulse' : ''}
    `}>
      {/* 盒子图标/内容 */}
      <div className="text-center mb-4">
        {isOpened ? (
          <div className="space-y-2">
            <div className="text-4xl">
              {boxInfo.rewardTier === 0 && "📦"} {/* Common */}
              {boxInfo.rewardTier === 1 && "💎"} {/* Rare */}
              {boxInfo.rewardTier === 2 && "👑"} {/* Epic */}
              {boxInfo.rewardTier === 3 && "🏆"} {/* Legendary */}
            </div>
            <div className="text-lg font-bold text-white">
              {tierNames[boxInfo.rewardTier]} Reward!
            </div>
            <div className="text-sm text-white/80">
              {Number(boxInfo.rewardAmount) / 1e18} ETH
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-6xl opacity-50">
              {isOpening ? "✨" : "📦"}
            </div>
            <div className="text-lg font-bold text-gray-300">
              {isOpening ? "Opening..." : "Mystery Box"}
            </div>
          </div>
        )}
      </div>

      {/* 盒子信息 */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-300">Box ID:</span>
          <span className="text-white font-mono">#{tokenId.toString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-300">Status:</span>
          <span className={`font-semibold ${isOpened ? 'text-green-400' : 'text-yellow-400'}`}>
            {isOpened ? 'Opened' : 'Unopened'}
          </span>
        </div>
        {isOpened && (
          <div className="flex justify-between">
            <span className="text-gray-300">Claimed:</span>
            <span className={`font-semibold ${boxInfo.rewardClaimed ? 'text-green-400' : 'text-red-400'}`}>
              {boxInfo.rewardClaimed ? 'Yes' : 'No'}
            </span>
          </div>
        )}
      </div>

      {/* 操作按钮 */}
      <div className="mt-4">
        {!isOpened ? (
          <button
            className="w-full button-primary"
            disabled={!blindBox.canOpen || isOpening}
            onClick={handleOpenBox}
          >
            {isOpening ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Opening...
              </span>
            ) : (
              "Open Box"
            )}
          </button>
        ) : (
          <div className="space-y-2">
            {!boxInfo.rewardClaimed && boxInfo.rewardAmount > 0 ? (
              <button
                className="w-full button-primary"
                disabled={!blindBox.canClaim}
                onClick={handleClaimReward}
              >
                Claim {Number(boxInfo.rewardAmount) / 1e18} ETH
              </button>
            ) : (
              <div className="w-full text-center py-2 text-green-400 font-semibold">
                {boxInfo.rewardClaimed ? "Reward Claimed ✓" : "No Reward"}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 稀有度指示器 */}
      {isOpened && (
        <div className="absolute top-2 right-2">
          <div className={`
            px-2 py-1 rounded-full text-xs font-bold text-white
            ${boxInfo.rewardTier === 0 && 'bg-gray-600'}
            ${boxInfo.rewardTier === 1 && 'bg-blue-600'}
            ${boxInfo.rewardTier === 2 && 'bg-purple-600'}
            ${boxInfo.rewardTier === 3 && 'bg-yellow-600'}
          `}>
            {tierNames[boxInfo.rewardTier]}
          </div>
        </div>
      )}
    </div>
  );
};
