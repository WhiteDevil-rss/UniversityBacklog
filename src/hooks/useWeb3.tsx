/* eslint-disable */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { ethers } from "ethers";

export type UserRole = "ADMIN" | "STUDENT";

interface Web3ContextType {
  account: string | null;
  connectWallet: () => Promise<void>;
  isMock: boolean;
  setIsMock: (val: boolean) => void;
  isLoading: boolean;
  role: UserRole;
  setMockAccount: (address: string) => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

// Local Hardhat default accounts
export const MOCK_ACCOUNTS = {
  ADMIN: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  STUDENT: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
};

export function Web3Provider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<UserRole>("STUDENT");

  const updateRole = (address: string) => {
    if (address.toLowerCase() === MOCK_ACCOUNTS.ADMIN.toLowerCase()) {
        setRole("ADMIN");
    } else {
        setRole("STUDENT");
    }
  };

  useEffect(() => {
    if (typeof window === "undefined" || !(window as any).ethereum) {
      setIsMock(true);
    }
    
    // Check saved mock account
    const saved = localStorage.getItem("web3_mock_account");
    if (saved && isMock) {
        setAccount(saved);
        updateRole(saved);
    }
  }, [isMock]);


  const connectWallet = async () => {
    setIsLoading(true);
    try {
      if (typeof window !== "undefined" && (window as any).ethereum && !isMock) {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const accounts = await provider.send("eth_requestAccounts", []);
        setAccount(accounts[0]);
        // In real mode, role would be fetched from contract (but for now student is default)
        setRole("STUDENT"); 
      } else {
        // Default Mock Admin
        const defaultMock = MOCK_ACCOUNTS.ADMIN;
        setAccount(defaultMock);
        updateRole(defaultMock);
        localStorage.setItem("web3_mock_account", defaultMock);
        setIsLoading(false);
        return;
      }
    } catch (error) {
      console.error("Connection failed", error);
    }
    setIsLoading(false);
  };

  const setMockAccount = (address: string) => {
    setAccount(address);
    updateRole(address);
    localStorage.setItem("web3_mock_account", address);
  };

  return (
    <Web3Context.Provider value={{ 
        account, 
        connectWallet, 
        isMock, 
        setIsMock, 
        isLoading, 
        role, 
        setMockAccount 
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error("useWeb3 must be used within a Web3Provider");
  }
  return context;
}
