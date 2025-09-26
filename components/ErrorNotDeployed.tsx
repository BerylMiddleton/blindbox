export function ErrorNotDeployed({ chainId }: { chainId?: number }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
      <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-8 max-w-md">
        <div className="text-red-400 mb-4">
          <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-white mb-2">Contract Not Deployed</h3>
        <p className="text-gray-300 mb-4">
          The BlindBox contract is not deployed on chain ID {chainId}.
        </p>
        <div className="text-sm text-gray-400 space-y-2">
          <p>To deploy the contract:</p>
          <ol className="list-decimal list-inside space-y-1 text-left">
            <li>Run <code className="bg-gray-800 px-2 py-1 rounded">npm install</code></li>
            <li>Start local node: <code className="bg-gray-800 px-2 py-1 rounded">npx hardhat node</code></li>
            <li>Deploy contract: <code className="bg-gray-800 px-2 py-1 rounded">npx hardhat deploy</code></li>
          </ol>
        </div>
      </div>
    </div>
  );
}
