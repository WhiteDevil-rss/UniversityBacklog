/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useWeb3, MOCK_ACCOUNTS } from "@/hooks/useWeb3";
import { useContract } from "@/hooks/useContract";
import { ethers } from "ethers";
import Link from "next/link";
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  Loader2, 
  ArrowRight,
  Zap,
  FileText,
  Globe
} from "lucide-react";

const Stepper = ({ step }: { step: number }) => {
  const steps = ["Configure", "Authorize", "Broadcast"];
  return (
    <div className="flex items-center justify-center gap-16 mb-24 select-none relative z-10">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-5 group">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all duration-700 shadow-xl ${
            i + 1 <= step 
              ? "bg-white border-white text-black shadow-white/5" 
              : "bg-white/[0.03] border-white/10 text-white/20"
          }`}>
            <span className="text-xs font-black italic">{i + 1}</span>
          </div>
          <span className={`text-[10px] uppercase font-black tracking-[0.3em] transition-all duration-500 ${
            i + 1 <= step ? "text-white italic" : "text-white/20"
          }`}>{s}</span>
          {i < steps.length - 1 && (
            <div className="w-16 h-[1px] bg-white/10 ml-6 opacity-30" />
          )}
        </div>
      ))}
    </div>
  );
};

function RevaluationContent() {
  const { account, isMock } = useWeb3();
  const contract = useContract();
  const searchParams = useSearchParams();
  const subjectCode = searchParams.get("code") || "CS201";
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleApply = async () => {
    setLoading(true);
    setStatus("Broadcasting to Network Consensus...");
    
    if (isMock) {
        try {
            await fetch("/api/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    subjectCode: subjectCode,
                    student: account || MOCK_ACCOUNTS.STUDENT,
                    currentMarks: 28, // Default old marks for demo
                    feePaid: "0.5"
                })
            });
            setStep(3);
            setLoading(false);
            setStatus("Success: Escrow Authorized & Broadcasted.");
        } catch (e) {
            console.error("Failed to apply for revaluation", e);
            setStatus("Network Error.");
            setLoading(false);
        }
        return;
    }

    if (!contract) return;
    try {
        const tx = await contract.applyForRevaluation(subjectCode, {
            value: ethers.parseEther("0.5")
        });
        await tx.wait();
        setStep(3);
    } catch (e) {
        console.error(e);
        setStatus("Transaction Failed.");
    }
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col pt-12">
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-10">
        <div className="text-center mb-24 relative">
           <div className="absolute top-[-100%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[140px] pointer-events-none" />
           
           <div className="inline-flex items-center gap-3 mb-8 px-5 py-2 rounded-full bg-white/[0.03] border border-white/10 backdrop-blur-md relative z-10 shadow-inner">
              <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">Protocol Resolution Engine</span>
           </div>
           
           <h1 className="text-6xl md:text-9xl font-black tracking-tighter uppercase italic leading-none mb-6 relative z-10">Escrow <br /><span className="text-white/20 not-italic tracking-widest">Authorization</span></h1>
           <p className="text-white/40 text-lg md:text-xl font-medium font-outfit max-w-2xl mx-auto leading-relaxed relative z-10">Verify critical parameters and broadcast your cryptographic revaluation stake to the decentralized network.</p>
        </div>

        <Stepper step={step} />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
               key="step1"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="glass-card p-16 rounded-[3.5rem] border border-white/10 shadow-2xl backdrop-blur-3xl z-10 relative max-w-4xl mx-auto"
            >
               <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20 mb-12 pb-6 border-b border-white/10 italic">Application Manifest v4.2</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                  <div className="flex flex-col gap-3">
                     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Subject Identifier</span>
                     <span className="text-4xl font-black italic tracking-tighter text-primary uppercase">{subjectCode}</span>
                  </div>
                  <div className="flex flex-col gap-3">
                     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Authorized Escrow</span>
                     <span className="text-4xl font-black italic tracking-tighter text-white/80">0.5 <span className="text-xl not-italic text-white/40 opacity-50 uppercase font-medium">ETH</span></span>
                  </div>
                  <div className="flex flex-col gap-3">
                     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Protocol Target</span>
                     <span className="text-xs font-mono text-white/30 truncate uppercase tracking-tighter">0x{"8f3b2a9c1180"}...</span>
                  </div>
                  <div className="flex flex-col gap-3">
                     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">Signer Identity</span>
                     <span className="text-xs font-mono text-white/30 truncate uppercase tracking-tighter">{account?.slice(0, 18)}...</span>
                  </div>
               </div>
               
               <div className="bg-white/5 p-10 rounded-[2rem] border border-white/10 mb-16 shadow-inner group transition-all hover:border-primary/20">
                  <div className="flex gap-6">
                     <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 shrink-0 mt-1">
                        <ShieldCheck className="w-6 h-6 text-primary shadow-[0_0_10px_rgba(255,255,255,0.2)]" />
                     </div>
                     <div>
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 mb-2">Non-Custodial Escrow Disclaimer</h4>
                        <p className="text-xs text-white/30 leading-relaxed font-medium font-outfit">By proceeding, you authorize the dynamic locking of 0.5 ETH into the University Global Revaluation Protocol. Funds are managed autonomously via audited smart contracts.</p>
                     </div>
                  </div>
               </div>
 
               <button 
                  onClick={() => setStep(2)}
                  className="w-full px-8 py-6 btn-primary text-sm font-black uppercase tracking-[0.4em] rounded-[1.5rem] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
               >
                  Verify & Authorize
               </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
               key="step2"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="glass-card p-20 rounded-[3.5rem] border border-white/10 text-center max-w-2xl mx-auto shadow-2xl backdrop-blur-3xl z-10 relative"
            >
               <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center border border-white/10 mx-auto mb-10 shadow-inner group">
                  <Lock className={`w-10 h-10 transition-all duration-1000 ${loading ? 'animate-pulse text-primary shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'text-white/20 group-hover:text-white/40'}`} />
               </div>
               <h3 className="text-4xl font-black tracking-tighter uppercase italic mb-6">Awaiting Signal</h3>
               <p className="text-white/40 text-lg font-medium font-outfit mb-16 max-w-sm mx-auto leading-relaxed">Securely confirm the cryptographic transaction in your authorized Web3 provider to broadcast your stake.</p>
               
               <button 
                  onClick={handleApply}
                  disabled={loading}
                  className="w-full px-8 py-6 btn-primary text-sm font-black uppercase tracking-[0.4em] rounded-[1.5rem] disabled:opacity-30 disabled:grayscale transition-all hover:scale-[1.05] active:scale-95 shadow-2xl shadow-primary/20"
               >
                  {loading ? (
                    <div className="flex items-center justify-center gap-4">
                       <Loader2 className="w-5 h-5 animate-spin" />
                       <span>Broadcasting...</span>
                    </div>
                  ) : "Broadcast Stake"}
               </button>
               
               {status && (
                  <p className="mt-10 text-[10px] font-black uppercase tracking-[0.5em] text-primary/60 animate-pulse italic">{status}</p>
               )}
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
               key="step3"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="glass-card p-20 rounded-[3.5rem] border border-white/10 text-center max-w-2xl mx-auto shadow-2xl backdrop-blur-3xl z-10 relative overflow-hidden"
            >
               <div className="absolute inset-0 bg-primary/5 pointer-events-none blur-3xl rounded-full translate-y-1/2" />
               <div className="w-24 h-24 bg-primary/20 rounded-[2.5rem] flex items-center justify-center border border-primary/30 mx-auto mb-10 shadow-2xl shadow-primary/20 relative z-10">
                  <CheckCircle2 className="w-10 h-10 text-primary shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
               </div>
               <h3 className="text-4xl font-black tracking-tighter uppercase italic mb-6 relative z-10">Stake <span className="text-primary italic">Confirmed</span></h3>
               <p className="text-white/40 text-lg font-medium font-outfit mb-16 max-w-sm mx-auto leading-relaxed relative z-10">The revaluation request for <span className="text-white font-black italic">{subjectCode}</span> has been successfully indexed on-chain.</p>
               
               <div className="flex flex-col sm:flex-row items-center gap-6 justify-center relative z-10">
                  <Link href="/dashboard" className="w-full sm:w-auto px-10 py-4 bg-white/[0.05] text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-center">
                     View Ledger
                  </Link>
                  <Link href="/results" className="w-full sm:w-auto px-10 py-4 bg-white/[0.05] text-white font-black uppercase tracking-[0.3em] text-[10px] rounded-xl border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-center">
                     Audit Report
                  </Link>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function RevaluationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black flex items-center justify-center text-white/20 uppercase tracking-[0.5em] font-bold text-[10px]">Negotiating Consensus...</div>}>
      <RevaluationContent />
    </Suspense>
  );
}
