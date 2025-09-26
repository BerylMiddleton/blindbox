"use client";

import { useFhevm } from "../fhevm/useFhevm";
import { useMetaMaskEthersSigner } from "../hooks/metamask/useMetaMaskEthersSigner";
import { useBlindBox } from "@/hooks/useBlindBox";
import { ErrorNotDeployed } from "./ErrorNotDeployed";
import { BoxCard } from "./BoxCard";
import { StatsPanel } from "./StatsPanel";
import { RewardConfigPanel } from "./RewardConfigPanel";

export const BlindBoxDemo = () => {
  const {
    provider,
    chainId,
    accounts,
    isConnected,
    connect,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
    initialMockChains,
  } = useMetaMaskEthersSigner();

  // FHEVM实例
  const {
    instance: fhevmInstance,
    status: fhevmStatus,
    error: fhevmError,
  } = useFhevm({
    provider,
    chainId,
    initialMockChains,
    enabled: true,
  });

  // BlindBox业务逻辑
  const blindBox = useBlindBox({
    instance: fhevmInstance,
    eip1193Provider: provider,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  });

  const buttonClass =
    "inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-semibold text-white shadow-lg " +
    "transition-all duration-200 hover:from-purple-700 hover:to-pink-700 hover:shadow-xl active:scale-95 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 " +
    "disabled:opacity-50 disabled:pointer-events-none disabled:hover:scale-100";

  const titleClass = "font-semibold text-white text-lg mt-6 mb-4";

  if (!isConnected) {
    return (
      <div className="flex justify-center">
        <button
          className={buttonClass}
          disabled={isConnected}
          onClick={connect}
        >
          <span className="text-2xl p-4">Connect to MetaMask</span>
        </button>
      </div>
    );
  }

  if (blindBox.isDeployed === false) {
    return <ErrorNotDeployed chainId={chainId} />;
  }

  return (
    <div className="space-y-8">
      {/* 状态信息面板 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 链信息 */}
        <div className="stats-card">
          <h3 className={titleClass}>Chain Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-300">Chain ID:</span>
              <span className="text-white font-mono">{chainId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Account:</span>
              <span className="text-white font-mono">
                {accounts?.[0] ? `${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}` : "No account"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Contract:</span>
              <span className="text-white font-mono">
                {blindBox.contractAddress ? `${blindBox.contractAddress.slice(0, 6)}...${blindBox.contractAddress.slice(-4)}` : "Not deployed"}
              </span>
            </div>
          </div>
        </div>

        {/* FHEVM状态 */}
        <div className="stats-card">
          <h3 className={titleClass}>FHEVM Status</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-300">Instance:</span>
              <span className={`font-semibold ${fhevmInstance ? "text-green-400" : "text-red-400"}`}>
                {fhevmInstance ? "Ready" : "Not Ready"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Status:</span>
              <span className="text-white font-mono">{fhevmStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Error:</span>
              <span className={`text-sm ${fhevmError ? "text-red-400" : "text-green-400"}`}>
                {fhevmError ? "Error" : "None"}
              </span>
            </div>
          </div>
        </div>

        {/* 操作状态 */}
        <div className="stats-card">
          <h3 className={titleClass}>Operation Status</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-300">Purchasing:</span>
              <span className={`font-semibold ${blindBox.isPurchasing ? "text-yellow-400" : "text-gray-400"}`}>
                {blindBox.isPurchasing ? "Active" : "Idle"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Opening:</span>
              <span className={`font-semibold ${blindBox.isOpening ? "text-yellow-400" : "text-gray-400"}`}>
                {blindBox.isOpening ? "Active" : "Idle"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">Claiming:</span>
              <span className={`font-semibold ${blindBox.isClaiming ? "text-yellow-400" : "text-gray-400"}`}>
                {blindBox.isClaiming ? "Active" : "Idle"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 统计面板 */}
      <StatsPanel stats={blindBox.stats} />

      {/* 奖励配置面板 */}
      <RewardConfigPanel configs={blindBox.rewardConfigs} />

      {/* 购买盒子区域 */}
      <div className="stats-card">
        <h3 className={titleClass}>Purchase BlindBox</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-300 mb-2">
              Box Price: <span className="text-white font-mono">{blindBox.boxPrice ? `${Number(blindBox.boxPrice) / 1e18} ETH` : "Loading..."}</span>
            </p>
            <p className="text-sm text-gray-400">
              Each box contains a mystery reward with different rarity levels
            </p>
          </div>
          <button
            className={buttonClass}
            disabled={!blindBox.canPurchase}
            onClick={blindBox.purchaseBox}
          >
            {blindBox.isPurchasing ? "Purchasing..." : "Purchase Box"}
          </button>
        </div>
      </div>

      {/* 用户盒子区域 */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className={titleClass}>Your Boxes ({blindBox.userBoxes.length})</h3>
          <button
            className="button-secondary"
            disabled={blindBox.isRefreshing}
            onClick={blindBox.refreshData}
          >
            {blindBox.isRefreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {blindBox.userBoxes.length === 0 ? (
          <div className="stats-card text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <p className="text-gray-300 text-lg mb-2">No boxes yet</p>
            <p className="text-gray-400">Purchase your first mystery box to get started!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {blindBox.userBoxes.map((tokenId) => (
              <BoxCard
                key={tokenId.toString()}
                tokenId={tokenId}
                blindBox={blindBox}
              />
            ))}
          </div>
        )}
      </div>

      {/* 消息显示 */}
      {blindBox.message && (
        <div className="stats-card">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
            </div>
            <p className="text-white font-mono text-sm">{blindBox.message}</p>
          </div>
        </div>
      )}
    </div>
  );
};

