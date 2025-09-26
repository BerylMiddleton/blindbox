import { task } from "hardhat/config";
import type { TaskArguments } from "hardhat/types";

task("task:deployBlindBox")
  .setDescription("Deploy the BlindBox contract")
  .setAction(async function (_taskArguments: TaskArguments, { ethers, deployments }) {
    void _taskArguments;
    const { deploy } = deployments;
    const [deployer] = await ethers.getSigners();

    const blindBox = await deploy("BlindBox", {
      from: deployer.address,
      args: [],
      log: true,
    });

    console.log(`BlindBox contract deployed to: ${blindBox.address}`);
  });

task("task:getBoxPrice")
  .setDescription("Get the current box price")
  .addParam("contract", "The BlindBox contract address")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const blindBox: any = (await ethers.getContractFactory("BlindBox")).attach(taskArguments.contract);

    const price = await blindBox.boxPrice();
    console.log(`Current box price: ${ethers.formatEther(price)} ETH`);
  });

task("task:purchaseBox")
  .setDescription("Purchase a blind box")
  .addParam("contract", "The BlindBox contract address")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const [signer] = await ethers.getSigners();
    const blindBox: any = (await ethers.getContractFactory("BlindBox")).attach(taskArguments.contract);

    const price = await blindBox.boxPrice();
    const tx = await blindBox.connect(signer).purchaseBox({ value: price });
    const receipt = await tx.wait();

    console.log(`Box purchased! Transaction hash: ${receipt?.hash}`);
  });

task("task:openBox")
  .setDescription("Open a blind box")
  .addParam("contract", "The BlindBox contract address")
  .addParam("tokenid", "The token ID of the box to open")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const [signer] = await ethers.getSigners();
    const blindBox: any = (await ethers.getContractFactory("BlindBox")).attach(taskArguments.contract);

    const tx = await blindBox.connect(signer).openBox(taskArguments.tokenid);
    const receipt = await tx.wait();

    console.log(`Box opened! Transaction hash: ${receipt?.hash}`);
  });

task("task:getStats")
  .setDescription("Get BlindBox statistics")
  .addParam("contract", "The BlindBox contract address")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const blindBox: any = (await ethers.getContractFactory("BlindBox")).attach(taskArguments.contract);

    const stats = await blindBox.getStats();
    console.log(`Total Sold: ${stats[0]}`);
    console.log(`Total Opened: ${stats[1]}`);
    console.log(`Common: ${stats[2]}`);
    console.log(`Rare: ${stats[3]}`);
    console.log(`Epic: ${stats[4]}`);
    console.log(`Legendary: ${stats[5]}`);
  });

// Fund contract with ETH for paying rewards
task("task:fund")
  .setDescription("Fund the BlindBox contract with ETH")
  .addParam("contract", "The BlindBox contract address")
  .addParam("amount", "Amount in ETH to send")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const [signer] = await ethers.getSigners();
    const value = ethers.parseEther(taskArguments.amount);
    const tx = await signer.sendTransaction({ to: taskArguments.contract, value });
    const receipt = await tx.wait();
    console.log(`Funded ${taskArguments.amount} ETH to ${taskArguments.contract}. tx=${receipt?.hash}`);
  });

// Read contract ETH balance
task("task:balance")
  .setDescription("Read the BlindBox contract ETH balance")
  .addParam("contract", "The BlindBox contract address")
  .setAction(async function (taskArguments: TaskArguments, { ethers }) {
    const balance = await ethers.provider.getBalance(taskArguments.contract);
    console.log(`Balance: ${ethers.formatEther(balance)} ETH`);
  });