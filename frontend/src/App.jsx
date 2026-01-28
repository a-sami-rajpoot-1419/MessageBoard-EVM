import React, { useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";

// This file exists as a placeholder and gets overwritten by the local deploy script:
// `contracts/scripts/deploy-local.js` writes `frontend/src/contracts/BlockBoard.json`
import contractConfig from "./contracts/BlockBoard.json";

function shortAddr(addr) {
  if (!addr) return "";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export default function App() {
  const expectedChainId = Number(import.meta.env.VITE_EXPECTED_CHAIN_ID || 31337);

  const [address, setAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [lastMessage, setLastMessage] = useState("");
  const [messageCount, setMessageCount] = useState(0);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const hasMetaMask = useMemo(() => typeof window !== "undefined" && !!window.ethereum, []);
  const isOnExpectedNetwork = chainId === expectedChainId;

  const provider = useMemo(() => {
    if (!hasMetaMask) return null;
    return new ethers.providers.Web3Provider(window.ethereum);
  }, [hasMetaMask]);

  const contract = useMemo(() => {
    if (!provider) return null;
    if (!contractConfig?.address || !contractConfig?.abi?.length) return null;
    return new ethers.Contract(contractConfig.address, contractConfig.abi, provider);
  }, [provider]);

  async function refreshChain() {
    if (!provider) return;
    const network = await provider.getNetwork();
    setChainId(Number(network.chainId));
  }

  async function refreshState() {
    if (!contract) return;
    const msg = await contract.lastMessage();
    const count = await contract.messageCount();
    setLastMessage(msg);
    setMessageCount(Number(count));
  }

  async function connectWallet() {
    if (!hasMetaMask) {
      setStatus("MetaMask not detected. Install MetaMask to continue.");
      return;
    }

    try {
      setStatus("Requesting wallet connection…");
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAddress(accounts?.[0] || null);
      await refreshChain();
      setStatus("Wallet connected.");
    } catch (err) {
      setStatus(`Wallet connection failed: ${String(err)}`);
    }
  }

  async function postMessage() {
    if (!provider || !contract) return;
    if (!address) {
      setStatus("Connect wallet first.");
      return;
    }
    if (!isOnExpectedNetwork) {
      setStatus(`Wrong network. Expected chainId=${expectedChainId}, got chainId=${chainId}.`);
      return;
    }
    if (message.length === 0) {
      setStatus("Enter a message.");
      return;
    }
    if (message.length > 140) {
      setStatus("Message too long (max 140 chars).");
      return;
    }

    try {
      setIsPosting(true);
      setStatus("Sending transaction…");

      const signer = provider.getSigner();
      const signed = contract.connect(signer);
      const tx = await signed.postMessage(message);

      setStatus(`Transaction submitted: ${tx.hash}\nWaiting for confirmation…`);
      await tx.wait();

      setStatus(`Confirmed: ${tx.hash}`);
      setMessage("");
      await refreshState();
    } catch (err) {
      setStatus(`Transaction failed: ${String(err)}`);
    } finally {
      setIsPosting(false);
    }
  }

  useEffect(() => {
    if (!provider) return;

    refreshChain().catch(() => undefined);

    const onChainChanged = () => {
      refreshChain().catch(() => undefined);
      refreshState().catch(() => undefined);
    };

    const onAccountsChanged = (accounts) => {
      setAddress(accounts?.[0] || null);
      refreshState().catch(() => undefined);
    };

    window.ethereum.on?.("chainChanged", onChainChanged);
    window.ethereum.on?.("accountsChanged", onAccountsChanged);

    return () => {
      window.ethereum.removeListener?.("chainChanged", onChainChanged);
      window.ethereum.removeListener?.("accountsChanged", onAccountsChanged);
    };
  }, [provider]);

  useEffect(() => {
    if (!contract) return;
    refreshState().catch((e) => setStatus(`Read failed: ${String(e)}`));
  }, [contract]);

  return (
    <div className="container">
      <div className="header">
        <h1 className="title">BlockBoard</h1>
        <button className="btn primary" onClick={connectWallet}>
          {address ? shortAddr(address) : "Connect Wallet"}
        </button>
      </div>

      <div className="card">
        <div className="label">Network</div>
        <div className="value">
          {chainId ? `chainId=${chainId}` : "—"}
          {!isOnExpectedNetwork && chainId != null ? (
            <span className="muted"> (expected {expectedChainId})</span>
          ) : null}
        </div>
        <div className="muted" style={{ marginTop: 6 }}>
          Contract: {contractConfig?.address ? contractConfig.address : "not deployed yet"}
        </div>
      </div>

      <div className="card">
        <div className="label">Latest Message</div>
        <div className="value">{lastMessage ? `"${lastMessage}"` : "(none yet)"}</div>
        <div style={{ height: 10 }} />
        <div className="label">Message Count</div>
        <div className="value">{messageCount}</div>
      </div>

      <div className="card">
        <div className="label">Post a new message</div>
        <div className="inputRow">
          <input
            className="input"
            placeholder="Type up to 140 characters…"
            value={message}
            maxLength={140}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className="btn success" disabled={isPosting || !address} onClick={postMessage}>
            {isPosting ? "Posting…" : "Post Message"}
          </button>
        </div>
        <div className="muted" style={{ marginTop: 8 }}>
          {message.length}/140
        </div>
      </div>

      <div className="card">
        <div className="label">Transaction Status</div>
        <div className="status">{status || "—"}</div>
        {!contractConfig?.address ? (
          <div className="muted" style={{ marginTop: 10 }}>
            Tip: start a local Hardhat node, deploy the contract, then refresh.
          </div>
        ) : null}
      </div>
    </div>
  );
}
