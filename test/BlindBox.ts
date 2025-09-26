import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("BlindBox", function () {
  // We define a fixture to reuse the same setup in every test.
  // We use loadFixture to run this setup once, snapshot that state,
  // and reset Hardhat Network to that snapshot in every test.
  async function deployBlindBoxFixture() {
    // Contracts are deployed using the first signer/account by default
    const [owner, otherAccount] = await ethers.getSigners();

    const BlindBox = await ethers.getContractFactory("BlindBox");
    const blindBox: any = await BlindBox.deploy();

    return { blindBox, owner, otherAccount };
  }

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      const { blindBox, owner } = await loadFixture(deployBlindBoxFixture);

      expect(await blindBox.owner()).to.equal(owner.address);
    });

    it("Should set the correct initial box price", async function () {
      const { blindBox } = await loadFixture(deployBlindBoxFixture);

      expect(await blindBox.boxPrice()).to.equal(ethers.parseEther("0.01"));
    });

    it("Should initialize reward configurations correctly", async function () {
      const { blindBox } = await loadFixture(deployBlindBoxFixture);

      const commonConfig = await blindBox.getRewardConfig(0); // COMMON
      expect(commonConfig.probability).to.equal(7000);
      expect(commonConfig.name).to.equal("Common");

      const legendaryConfig = await blindBox.getRewardConfig(3); // LEGENDARY
      expect(legendaryConfig.probability).to.equal(100);
      expect(legendaryConfig.name).to.equal("Legendary");
    });
  });

  describe("Box Purchase", function () {
    it("Should allow users to purchase boxes", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();
      
      await expect(
        blindBox.connect(otherAccount).purchaseBox({ value: boxPrice })
      ).to.emit(blindBox, "BoxPurchased")
        .withArgs(otherAccount.address, 1, boxPrice, await ethers.provider.getBlock("latest").then(b => b!.timestamp + 1));

      expect(await blindBox.balanceOf(otherAccount.address)).to.equal(1);
      expect(await blindBox.totalSold()).to.equal(1);
    });

    it("Should reject insufficient payment", async function () {
      const { blindBox, otherAccount, owner } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();
      const insufficientAmount = boxPrice - 1n;

      await expect(
        blindBox.connect(otherAccount).purchaseBox({ value: insufficientAmount })
      ).to.be.revertedWith("Insufficient payment");
    });

    it("Should refund excess payment", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();
      const excessAmount = boxPrice + ethers.parseEther("0.01");

      const balanceBefore = await ethers.provider.getBalance(otherAccount.address);
      
      const tx = await blindBox.connect(otherAccount).purchaseBox({ value: excessAmount });
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      const balanceAfter = await ethers.provider.getBalance(otherAccount.address);
      
      // Should only deduct box price + gas, not the excess
      expect(balanceBefore - balanceAfter).to.equal(boxPrice + gasUsed);
    });
  });

  describe("Box Opening", function () {
    it("Should allow box owners to open their boxes", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // First purchase a box
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });

      // Then open it
      await expect(
        blindBox.connect(otherAccount).openBox(1)
      ).to.emit(blindBox, "BoxOpened");

      const boxInfo = await blindBox.getBoxInfo(1);
      expect(boxInfo.status).to.equal(1); // OPENED
      expect(boxInfo.rewardAmount).to.be.greaterThan(0);
    });

    it("Should reject opening by non-owners", async function () {
      const { blindBox, owner, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // Owner purchases a box
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(owner).purchaseBox({ value: boxPrice });

      // Other account tries to open it
      await expect(
        blindBox.connect(otherAccount).openBox(1)
      ).to.be.revertedWith("Not box owner");
    });

    it("Should reject opening already opened boxes", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // Purchase and open a box
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).openBox(1);

      // Try to open again
      await expect(
        blindBox.connect(otherAccount).openBox(1)
      ).to.be.revertedWith("Box already opened");
    });
  });

  describe("Reward Claiming", function () {
    it("Should allow users to claim rewards after opening", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // Purchase and open a box
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).openBox(1);

      const boxInfo = await blindBox.getBoxInfo(1);
      const rewardAmount = boxInfo.rewardAmount;

      // Fund the contract for rewards
      await owner.sendTransaction({
        to: await blindBox.getAddress(),
        value: ethers.parseEther("1")
      });

      const balanceBefore = await ethers.provider.getBalance(otherAccount.address);

      await expect(
        blindBox.connect(otherAccount).claimReward(1)
      ).to.emit(blindBox, "RewardClaimed")
        .withArgs(otherAccount.address, 1, boxInfo.rewardTier, rewardAmount, await ethers.provider.getBlock("latest").then(b => b!.timestamp + 1));

      const balanceAfter = await ethers.provider.getBalance(otherAccount.address);
      expect(balanceAfter).to.be.greaterThan(balanceBefore);
    });

    it("Should reject claiming from unopened boxes", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // Purchase but don't open
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });

      await expect(
        blindBox.connect(otherAccount).claimReward(1)
      ).to.be.revertedWith("Box not opened");
    });

    it("Should reject double claiming", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      // Purchase, open, and claim
      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).openBox(1);

      // Fund contract
      await owner.sendTransaction({
        to: await blindBox.getAddress(),
        value: ethers.parseEther("1")
      });

      await blindBox.connect(otherAccount).claimReward(1);

      // Try to claim again
      await expect(
        blindBox.connect(otherAccount).claimReward(1)
      ).to.be.revertedWith("Reward already claimed");
    });
  });

  describe("Statistics", function () {
    it("Should track statistics correctly", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();

      // Purchase multiple boxes
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });

      expect(await blindBox.totalSold()).to.equal(3);
      expect(await blindBox.userBoxCount(otherAccount.address)).to.equal(3);

      // Open one box
      await blindBox.connect(otherAccount).openBox(1);

      expect(await blindBox.totalOpened()).to.equal(1);
      expect(await blindBox.userOpenedCount(otherAccount.address)).to.equal(1);

      const stats = await blindBox.getStats();
      expect(stats[0]).to.equal(3); // totalSold
      expect(stats[1]).to.equal(1); // totalOpened
    });
  });

  describe("Admin Functions", function () {
    it("Should allow owner to update box price", async function () {
      const { blindBox, owner } = await loadFixture(deployBlindBoxFixture);

      const newPrice = ethers.parseEther("0.02");
      await blindBox.connect(owner).setBoxPrice(newPrice);

      expect(await blindBox.boxPrice()).to.equal(newPrice);
    });

    it("Should reject price updates from non-owners", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const newPrice = ethers.parseEther("0.02");
      
      await expect(
        blindBox.connect(otherAccount).setBoxPrice(newPrice)
      ).to.be.revertedWithCustomError(blindBox, "OwnableUnauthorizedAccount");
    });

    it("Should allow owner to withdraw funds", async function () {
      const { blindBox, owner } = await loadFixture(deployBlindBoxFixture);

      // Add some funds to the contract
      const fundAmount = ethers.parseEther("1");
      await owner.sendTransaction({
        to: await blindBox.getAddress(),
        value: fundAmount
      });

      const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
      
      const tx = await blindBox.connect(owner).withdraw(fundAmount);
      const receipt = await tx.wait();
      const gasUsed = receipt!.gasUsed * receipt!.gasPrice;

      const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
      
      expect(ownerBalanceAfter).to.equal(ownerBalanceBefore + fundAmount - gasUsed);
    });
  });

  describe("Query Functions", function () {
    it("Should return user boxes correctly", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();

      // Purchase multiple boxes
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });

      const userBoxes = await blindBox.getUserBoxes(otherAccount.address);
      expect(userBoxes.length).to.equal(2);
      expect(userBoxes[0]).to.equal(1);
      expect(userBoxes[1]).to.equal(2);
    });

    it("Should return box info correctly", async function () {
      const { blindBox, otherAccount } = await loadFixture(deployBlindBoxFixture);

      const boxPrice = await blindBox.boxPrice();
      await blindBox.connect(otherAccount).purchaseBox({ value: boxPrice });

      const boxInfo = await blindBox.getBoxInfo(1);
      expect(boxInfo.tokenId).to.equal(1);
      expect(boxInfo.owner).to.equal(otherAccount.address);
      expect(boxInfo.status).to.equal(0); // UNOPENED
      expect(boxInfo.rewardClaimed).to.be.false;
    });
  });
});
