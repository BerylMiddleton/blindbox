"use client";

import { BlindBoxDemo } from "@/components/BlindBoxDemo";

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-4">
          Welcome to BlindBox
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Experience the thrill of opening mystery boxes with provably fair randomness 
          powered by FHEVM technology. Each box contains exciting rewards with different 
          rarity levels!
        </p>
      </div>
      
      <BlindBoxDemo />
    </div>
  );
}
