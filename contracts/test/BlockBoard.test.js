import { expect } from "chai";
import { network } from "hardhat";

describe("BlockBoard", function () {
  it("starts empty", async function () {
    const { ethers } = await network.connect();
    const BlockBoard = await ethers.getContractFactory("BlockBoard");
    const blockBoard = await BlockBoard.deploy();
    await blockBoard.waitForDeployment();

    expect(await blockBoard.lastMessage()).to.equal("");
    expect(await blockBoard.messageCount()).to.equal(0n);
  });

  it("posts a message, updates state, emits event", async function () {
    const { ethers } = await network.connect();
    const [sender] = await ethers.getSigners();

    const BlockBoard = await ethers.getContractFactory("BlockBoard");
    const blockBoard = await BlockBoard.deploy();
    await blockBoard.waitForDeployment();

    const tx = await blockBoard.postMessage("Hello World");
    const receipt = await tx.wait();

    const eventLogs = receipt.logs
      .filter((l) => l.address.toLowerCase() === (blockBoard.target ?? "").toLowerCase())
      .map((l) => {
        try {
          return blockBoard.interface.parseLog({ topics: l.topics, data: l.data });
        } catch {
          return null;
        }
      })
      .filter(Boolean);

    const messagePosted = eventLogs.find((e) => e.name === "MessagePosted");
    expect(messagePosted, "MessagePosted event not found").to.not.equal(undefined);
    expect(messagePosted.args.sender).to.equal(sender.address);
    expect(messagePosted.args.message).to.equal("Hello World");
    expect(messagePosted.args.count).to.equal(1n);

    expect(await blockBoard.lastMessage()).to.equal("Hello World");
    expect(await blockBoard.messageCount()).to.equal(1n);
  });

  it("rejects messages longer than 140 chars", async function () {
    const { ethers } = await network.connect();
    const BlockBoard = await ethers.getContractFactory("BlockBoard");
    const blockBoard = await BlockBoard.deploy();
    await blockBoard.waitForDeployment();

    const longMessage = "a".repeat(141);

    try {
      await blockBoard.postMessage(longMessage);
      expect.fail("Expected revert");
    } catch (err) {
      expect(String(err)).to.include("Message too long");
    }
  });
});
