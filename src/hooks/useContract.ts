/* eslint-disable */
"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { useWeb3 } from "./useWeb3";
import UniversityBacklogABI from "@/artifacts/contracts/UniversityBacklog.sol/UniversityBacklog.json";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export function useContract() {
  const { account, isMock } = useWeb3();
  const [contract, setContract] = useState<any>(null);

  useEffect(() => {
    const initContract = async () => {
      if (typeof window !== "undefined" && (window as any).ethereum && account && !isMock) {
        try {
          const provider = new ethers.BrowserProvider((window as any).ethereum);
          const signer = await provider.getSigner();
          const contractInstance = new ethers.Contract(
            CONTRACT_ADDRESS,
            UniversityBacklogABI.abi,
            signer
          );
          setContract(contractInstance);
        } catch (error) {
          console.error("Failed to initialize contract", error);
        }
      }
    };

    initContract();
  }, [account, isMock]);

  return contract;
}
