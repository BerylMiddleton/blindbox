"use client";

import { ethers } from "ethers";
import {
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { FhevmInstance } from "@/fhevm/fhevmTypes";

// 导入生成的ABI和地址
import { BlindBoxAddresses } from "@/abi/BlindBoxAddresses";
import { BlindBoxABI } from "@/abi/BlindBoxABI";

export type BoxInfo = {
  tokenId: bigint;
  owner: string;
  status: number; // 0: UNOPENED, 1: OPENED
  purchaseTime: bigint;
  rewardTier: number; // 0: COMMON, 1: RARE, 2: EPIC, 3: LEGENDARY
  rewardAmount: bigint;
  rewardClaimed: boolean;
};

export type RewardConfig = {
  probability: bigint;
  minAmount: bigint;
  maxAmount: bigint;
  name: string;
};

export type Stats = {
  totalSold: bigint;
  totalOpened: bigint;
  commonCount: bigint;
  rareCount: bigint;
  epicCount: bigint;
  legendaryCount: bigint;
};

type BlindBoxInfoType = {
  abi: typeof BlindBoxABI.abi;
  address?: `0x${string}`;
  chainId?: number;
  chainName?: string;
};

/**
 * 解析BlindBox合约元数据
 */
function getBlindBoxByChainId(chainId: number | undefined): BlindBoxInfoType {
  if (!chainId) {
    return { abi: BlindBoxABI.abi };
  }

  const entry = BlindBoxAddresses[chainId.toString() as keyof typeof BlindBoxAddresses];

  if (!("address" in entry) || entry.address === ethers.ZeroAddress) {
    return { abi: BlindBoxABI.abi, chainId };
  }

  return {
    address: entry?.address as `0x${string}` | undefined,
    chainId: entry?.chainId ?? chainId,
    chainName: entry?.chainName,
    abi: BlindBoxABI.abi,
  };
}

export const useBlindBox = (parameters: {
  instance: FhevmInstance | undefined;
  eip1193Provider: ethers.Eip1193Provider | undefined;
  chainId: number | undefined;
  ethersSigner: ethers.JsonRpcSigner | undefined;
  ethersReadonlyProvider: ethers.ContractRunner | undefined;
  sameChain: RefObject<(chainId: number | undefined) => boolean>;
  sameSigner: RefObject<
    (ethersSigner: ethers.JsonRpcSigner | undefined) => boolean
  >;
}) => {
  const {
    instance,
    chainId,
    ethersSigner,
    ethersReadonlyProvider,
    sameChain,
    sameSigner,
  } = parameters;

  // 状态管理
  const [boxPrice, setBoxPrice] = useState<bigint>(BigInt(0));
  const [userBoxes, setUserBoxes] = useState<bigint[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalSold: BigInt(0),
    totalOpened: BigInt(0),
    commonCount: BigInt(0),
    rareCount: BigInt(0),
    epicCount: BigInt(0),
    legendaryCount: BigInt(0),
  });
  const [selectedBox, setSelectedBox] = useState<BoxInfo | undefined>(undefined);
  const [rewardConfigs, setRewardConfigs] = useState<RewardConfig[]>([]);
  const [refreshCounter, setRefreshCounter] = useState<number>(0);

  // 操作状态
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [isOpening, setIsOpening] = useState<boolean>(false);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  // Refs
  const blindBoxRef = useRef<BlindBoxInfoType | undefined>(undefined);
  const isPurchasingRef = useRef<boolean>(isPurchasing);
  const isOpeningRef = useRef<boolean>(isOpening);
  const isClaimingRef = useRef<boolean>(isClaiming);
  const isRefreshingRef = useRef<boolean>(isRefreshing);

  // 合约信息
  const blindBox = useMemo(() => {
    const c = getBlindBoxByChainId(chainId);
    blindBoxRef.current = c;

    if (!c.address) {
      setMessage(`BlindBox deployment not found for chainId=${chainId}.`);
    }

    return c;
  }, [chainId]);

  const isDeployed = useMemo(() => {
    if (!blindBox) {
      return undefined;
    }
    return Boolean(blindBox.address) && blindBox.address !== ethers.ZeroAddress;
  }, [blindBox]);

  // 更新refs
  useEffect(() => {
    isPurchasingRef.current = isPurchasing;
    isOpeningRef.current = isOpening;
    isClaimingRef.current = isClaiming;
    isRefreshingRef.current = isRefreshing;
  }, [isPurchasing, isOpening, isClaiming, isRefreshing]);

  // 刷新数据
  const refreshData = useCallback(async () => {
    if (isRefreshingRef.current) return;

    if (!blindBoxRef.current?.address || !ethersReadonlyProvider || !ethersSigner) {
      return;
    }

    isRefreshingRef.current = true;
    setIsRefreshing(true);

    try {
      const contract = new ethers.Contract(
        blindBoxRef.current.address,
        blindBoxRef.current.abi,
        ethersReadonlyProvider
      );

      // 获取盒子价格
      const price = await contract.boxPrice();
      setBoxPrice(price);

      // 获取用户盒子
      const userAddress = await ethersSigner.getAddress();
      const boxes = await contract.getUserBoxes(userAddress);
      setUserBoxes(boxes);

      // 获取统计数据
      const statsData = await contract.getStats();
      setStats({
        totalSold: statsData[0],
        totalOpened: statsData[1],
        commonCount: statsData[2],
        rareCount: statsData[3],
        epicCount: statsData[4],
        legendaryCount: statsData[5],
      });

      // 获取奖励配置
      const configs: RewardConfig[] = [];
      for (let i = 0; i < 4; i++) {
        const config = await contract.getRewardConfig(i);
        configs.push(config);
      }
      setRewardConfigs(configs);

      setMessage("Data refreshed successfully");
      setRefreshCounter((c) => c + 1);
    } catch (error) {
      console.error("Failed to refresh data:", error);
      setMessage("Failed to refresh data");
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [ethersReadonlyProvider, ethersSigner]);

  // 自动刷新数据
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // 购买盒子
  const purchaseBox = useCallback(async () => {
    if (isPurchasingRef.current) return;

    if (!blindBox.address || !ethersSigner || !boxPrice) {
      setMessage("Cannot purchase: missing requirements");
      return;
    }

    const thisChainId = chainId;
    const thisBlindBoxAddress = blindBox.address;
    const thisEthersSigner = ethersSigner;

    isPurchasingRef.current = true;
    setIsPurchasing(true);
    setMessage("Purchasing box...");

    try {
      const isStale = () =>
        thisBlindBoxAddress !== blindBoxRef.current?.address ||
        !sameChain.current(thisChainId) ||
        !sameSigner.current(thisEthersSigner);

      const contract = new ethers.Contract(
        thisBlindBoxAddress,
        blindBox.abi,
        thisEthersSigner
      );

      const tx = await contract.purchaseBox({ value: boxPrice });
      setMessage(`Waiting for transaction: ${tx.hash}`);

      const receipt = await tx.wait();
      setMessage(`Box purchased successfully! Status: ${receipt?.status}`);

      if (isStale()) {
        setMessage("Purchase completed but data may be stale");
        return;
      }

      // 刷新数据
      await refreshData();
    } catch (error) {
      console.error("Purchase failed:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(`Purchase failed: ${msg}`);
    } finally {
      isPurchasingRef.current = false;
      setIsPurchasing(false);
    }
  }, [blindBox.address, blindBox.abi, ethersSigner, boxPrice, chainId, sameChain, sameSigner, refreshData]);

  // 开启盒子
  const openBox = useCallback(async (tokenId: bigint) => {
    if (isOpeningRef.current) return;

    if (!blindBox.address || !instance || !ethersSigner) {
      setMessage("Cannot open box: missing requirements");
      return;
    }

    const thisChainId = chainId;
    const thisBlindBoxAddress = blindBox.address;
    const thisEthersSigner = ethersSigner;
    const thisTokenId = tokenId;

    isOpeningRef.current = true;
    setIsOpening(true);
    setMessage("Opening box...");

    try {
      const isStale = () =>
        thisBlindBoxAddress !== blindBoxRef.current?.address ||
        !sameChain.current(thisChainId) ||
        !sameSigner.current(thisEthersSigner);

      const contract = new ethers.Contract(
        thisBlindBoxAddress,
        blindBox.abi,
        thisEthersSigner
      );

      const tx = await contract.openBox(thisTokenId);
      setMessage(`Waiting for box opening: ${tx.hash}`);

      const receipt = await tx.wait();
      setMessage(`Box opened successfully! Status: ${receipt?.status}`);

      if (isStale()) {
        setMessage("Box opened but data may be stale");
        return;
      }

      // 刷新数据
      await refreshData();
    } catch (error) {
      console.error("Open box failed:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(`Open box failed: ${msg}`);
    } finally {
      isOpeningRef.current = false;
      setIsOpening(false);
    }
  }, [blindBox.address, blindBox.abi, instance, ethersSigner, chainId, sameChain, sameSigner, refreshData]);

  // 领取奖励
  const claimReward = useCallback(async (tokenId: bigint) => {
    if (isClaimingRef.current) return;

    if (!blindBox.address || !ethersSigner) {
      setMessage("Cannot claim reward: missing requirements");
      return;
    }

    const thisChainId = chainId;
    const thisBlindBoxAddress = blindBox.address;
    const thisEthersSigner = ethersSigner;
    const thisTokenId = tokenId;

    isClaimingRef.current = true;
    setIsClaiming(true);
    setMessage("Claiming reward...");

    try {
      const isStale = () =>
        thisBlindBoxAddress !== blindBoxRef.current?.address ||
        !sameChain.current(thisChainId) ||
        !sameSigner.current(thisEthersSigner);

      const contract = new ethers.Contract(
        thisBlindBoxAddress,
        blindBox.abi,
        thisEthersSigner
      );

      const tx = await contract.claimReward(thisTokenId);
      setMessage(`Waiting for reward claim: ${tx.hash}`);

      const receipt = await tx.wait();
      setMessage(`Reward claimed successfully! Status: ${receipt?.status}`);

      if (isStale()) {
        setMessage("Reward claimed but data may be stale");
        return;
      }

      // 刷新数据
      await refreshData();
    } catch (error) {
      console.error("Claim reward failed:", error);
      const msg = error instanceof Error ? error.message : String(error);
      setMessage(`Claim reward failed: ${msg}`);
    } finally {
      isClaimingRef.current = false;
      setIsClaiming(false);
    }
  }, [blindBox.address, blindBox.abi, ethersSigner, chainId, sameChain, sameSigner, refreshData]);

  // 获取盒子详情
  const getBoxInfo = useCallback(async (tokenId: bigint): Promise<BoxInfo | undefined> => {
    if (!blindBox.address || !ethersReadonlyProvider) {
      return undefined;
    }

    try {
      const contract = new ethers.Contract(
        blindBox.address,
        blindBox.abi,
        ethersReadonlyProvider
      );

      const raw = await contract.getBoxInfo(tokenId);
      const normalized: BoxInfo = {
        tokenId: BigInt(raw.tokenId),
        owner: raw.owner as string,
        status: Number(raw.status),
        purchaseTime: BigInt(raw.purchaseTime),
        rewardTier: Number(raw.rewardTier),
        rewardAmount: BigInt(raw.rewardAmount),
        rewardClaimed: Boolean(raw.rewardClaimed),
      };
      return normalized;
    } catch (error) {
      console.error("Failed to get box info:", error);
      return undefined;
    }
  }, [blindBox.address, blindBox.abi, ethersReadonlyProvider]);

  // 计算能力检查
  const canPurchase = useMemo(() => {
    return (
      blindBox.address &&
      ethersSigner &&
      boxPrice > 0 &&
      !isPurchasing &&
      !isRefreshing
    );
  }, [blindBox.address, ethersSigner, boxPrice, isPurchasing, isRefreshing]);

  const canOpen = useMemo(() => {
    return (
      blindBox.address &&
      ethersSigner &&
      instance &&
      !isOpening &&
      !isRefreshing
    );
  }, [blindBox.address, ethersSigner, instance, isOpening, isRefreshing]);

  const canClaim = useMemo(() => {
    return (
      blindBox.address &&
      ethersSigner &&
      !isClaiming &&
      !isRefreshing
    );
  }, [blindBox.address, ethersSigner, isClaiming, isRefreshing]);

  return {
    // 合约信息
    contractAddress: blindBox.address,
    isDeployed,
    
    // 数据
    boxPrice,
    userBoxes,
    stats,
    selectedBox,
    rewardConfigs,
    refreshCounter,
    
    // 状态
    isPurchasing,
    isOpening,
    isClaiming,
    isRefreshing,
    message,
    
    // 能力检查
    canPurchase,
    canOpen,
    canClaim,
    
    // 操作函数
    purchaseBox,
    openBox,
    claimReward,
    refreshData,
    getBoxInfo,
    setSelectedBox,
  };
};
