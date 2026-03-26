/* eslint-disable */
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeb3, MOCK_ACCOUNTS } from "@/hooks/useWeb3";
import { useContract } from "@/hooks/useContract";
import { ethers } from "ethers";
import { 
  Search, 
  FileText, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  ArrowUpRight,
  ShieldCheck,
  History,
  Loader2,
  AlertTriangle,
  GraduationCap,
  Fingerprint,
  Cpu,
  Database,
  Globe,
  Zap,
  RefreshCw
} from "lucide-react";

const INITIAL_SUBJECTS = [
  { id: 1, name: "Data Structures", subject: "Data Structures", code: "CS201", marks: 28, status: "Fail", icon: Database, hash: "0x8a...2e4f" },
  { id: 2, name: "Database Systems", subject: "Database Systems", code: "CS202", marks: 45, status: "Pass", icon: Cpu, hash: "0x5c...1b9d" },
  { id: 3, name: "Operating Systems", subject: "Operating Systems", code: "CS203", marks: 31, status: "Fail", icon: Globe, hash: "0x3f...9a1c" },
  { id: 4, name: "Computer Networks", subject: "Computer Networks", code: "CS204", marks: 72, status: "Pass", icon: GraduationCap, hash: "0x7d...4b8e" },
];

const CircleGauge = ({ value, max = 100, status }: { value: number, max?: number, status: string }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / max) * circumference;
  const color = status === "Pass" ? "rgb(255, 255, 255)" : "rgba(255, 255, 255, 0.3)";

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50" cy="50" r={radius}
          stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="transparent"
        />
        <motion.circle
          cx="50" cy="50" r={radius}
          stroke={color} strokeWidth="4" fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold text-white">{value}</span>
      </div>
    </div>
  );
};

export default function Dashboard() {
  const { account, isMock, role, setMockAccount } = useWeb3();
  const contract = useContract();
  
  const [activeTab, setActiveTab] = useState("results");
  const [results, setResults] = useState(INITIAL_SUBJECTS);
  const [activeRequests, setActiveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchBlockchainData = useCallback(async () => {
    if (isMock) {
        setLoading(true);
        try {
            const res = await fetch("/api/requests");
            const data = await res.json();
            const allRequests = data.requests || [];
            const allMarks = data.marks || {};
            const studentMarks = allMarks[account || MOCK_ACCOUNTS.STUDENT] || {};
            
            const updated = INITIAL_SUBJECTS.map(subj => {
                const mockMark = studentMarks[subj.code];
                if (mockMark !== undefined) {
                    return {
                        ...subj,
                        marks: mockMark,
                        status: mockMark >= 35 ? "Pass" : "Fail"
                    };
                }
                return subj;
            });
            setResults(updated);

            const activeReqs = allRequests
                .filter((r: any) => r.student === (account || MOCK_ACCOUNTS.STUDENT) && r.status === "UNDER_REVALUATION")
                .map((req: any) => ({
                    id: req.id,
                    subjectCode: req.subjectCode,
                    status: "Under Review",
                    fee: req.feePaid,
                    oldMarks: req.currentMarks
                }));
            setActiveRequests(activeReqs);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
        return;
    }

    if (!contract || !account) return;
    setLoading(true);
    try {
        const count = await contract.requestCount();
        const reqs = [];
        for (let i = 0; i < Number(count); i++) {
            const req = await contract.revaluationRequests(i);
            if (req.student.toLowerCase() === account.toLowerCase() && !req.isResolved) {
                reqs.push({
                    id: i,
                    subjectCode: req.subjectCode,
                    status: "Under Review",
                    fee: ethers.formatEther(req.feePaid),
                    oldMarks: Number(req.oldMarks)
                });
            }
        }
        setActiveRequests(reqs);
        setLoading(false);
    } catch (e) {
        console.error("Fetch data failed", e);
        setLoading(false);
    }
  }, [contract, account, isMock]);

  useEffect(() => {
    fetchBlockchainData();
  }, [fetchBlockchainData]);

  const handleRevaluation = async (subjectCode: string) => {
    if (isMock) {
        setActionLoading(subjectCode);
        try {
            const subj = INITIAL_SUBJECTS.find(s => s.code === subjectCode);
            await fetch("/api/requests", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    subjectCode: subjectCode,
                    student: account || MOCK_ACCOUNTS.STUDENT,
                    currentMarks: subj?.marks || 0,
                    feePaid: "0.5"
                })
            });
            fetchBlockchainData();
        } catch (e) {
            console.error(e);
        }
        setActionLoading(null);
        return;
    }

    if (!contract) return;
    setActionLoading(subjectCode);
    try {
        const tx = await contract.applyForRevaluation(subjectCode, {
            value: ethers.parseEther("0.5")
        });
        await tx.wait();
        fetchBlockchainData();
    } catch (e) {
        console.error("Revaluation failed", e);
    }
    setActionLoading(null);
  };

  if (role === "ADMIN") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32 gap-10 text-center">
        <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10 shadow-inner">
          <GraduationCap className="w-10 h-10 text-white/20" />
        </div>
        <div className="flex flex-col gap-4">
            <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Identity <br /><span className="text-primary">Mismatch</span></h2>
            <p className="text-white/40 max-w-sm mx-auto text-lg font-medium font-outfit leading-relaxed">Please switch to a student identity to access individual academic records.</p>
        </div>
        {isMock && (
            <button 
                onClick={() => setMockAccount(MOCK_ACCOUNTS.STUDENT)}
                className="btn-primary px-10 py-4 text-sm font-black uppercase tracking-widest"
            >
                Switch Identity
            </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pt-12">
      <div className="max-w-[1440px] w-full mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-24 relative">
          <div className="absolute top-[-50%] left-[-5%] w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
          
          <div className="relative z-10">
             <div className="flex items-center gap-3 mb-6">
                <div className="w-1.5 h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/50">University Protocol • Verified Vault</span>
             </div>
             <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none mb-6">Student <br /><span className="text-white/20 not-italic">Credential</span> Vault</h1>
             <p className="text-white/40 text-lg md:text-xl font-medium font-outfit max-w-lg leading-relaxed">Encrypted academic records verified by decentralized consensus nodes.</p>
          </div>
          
          <div className="relative z-10 flex flex-col items-end gap-4">
             <div className="flex items-center gap-4 bg-white/[0.03] py-5 px-10 rounded-[2rem] border border-white/10 backdrop-blur-md shadow-inner">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]" />
                <div className="flex flex-col">
                   <span className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-0.5">Network Node Status</span>
                   <span className="text-xs font-black uppercase tracking-tighter text-white">Mainnet v2.5 Active</span>
                </div>
             </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 mb-16 border-b border-white/5 pb-1">
          {[
            { id: "results", label: "Records", icon: GraduationCap },
            { id: "disputes", label: "Disputes", icon: AlertTriangle },
            { id: "logs", label: "Logs", icon: History }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-4 px-2 text-[10px] font-bold uppercase tracking-[0.2em] transition-all relative ${
                activeTab === tab.id 
                  ? "text-white" 
                  : "text-white/30 hover:text-white/60"
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="tab-active" className="absolute bottom-[-1.5px] left-0 right-0 h-[3px] bg-white rounded-full shadow-[0_4px_12px_rgba(255,255,255,0.3)]" />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
             key={activeTab}
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             exit={{ opacity: 0, y: -10 }}
             transition={{ duration: 0.3 }}
          >
            {activeTab === "results" ? (
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {results.map((subj, idx) => (
                    <motion.div 
                      key={subj.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="glass-card p-12 rounded-[2.5rem] border border-white/5 flex flex-col justify-between min-h-[360px] group hover:border-white/20 transition-all duration-500 overflow-hidden relative"
                    >
                      <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
                         {subj.icon && <subj.icon className="w-32 h-32" />}
                      </div>

                      <div className="flex justify-between items-start mb-12 relative z-10">
                         <div className="flex flex-col gap-2">
                            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">{subj.code}</span>
                            <h3 className="text-3xl font-black tracking-tight uppercase italic">{subj.subject}</h3>
                         </div>
                         <div className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border shadow-sm ${subj.status === "Pass" ? 'border-primary/20 bg-primary/5 text-primary' : 'border-red-500/20 bg-red-500/5 text-red-500/60'}`}>
                            {subj.status === "Pass" ? "Protocol Verified" : "Action Required"}
                         </div>
                      </div>

                      <div className="flex items-end justify-between mt-auto relative z-10">
                         <div className="flex items-center gap-10">
                            <CircleGauge value={subj.marks} status={subj.status} />
                            <div className="flex flex-col gap-1.5">
                               <span className="text-[9px] font-black uppercase tracking-widest text-white/20">Cryptographic Hash</span>
                               <span className="text-[10px] font-mono text-white/40 truncate w-32 tracking-tighter">{subj.hash}</span>
                            </div>
                         </div>

                         <button 
                            onClick={() => handleRevaluation(subj.code)}
                            disabled={!!actionLoading}
                            className="btn-secondary py-4 px-8 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-white/10 transition-all active:scale-95"
                         >
                            {actionLoading === subj.code ? <Loader2 className="w-5 h-5 animate-spin" /> : "Initiate Audit"}
                         </button>
                      </div>
                    </motion.div>
                  ))}
               </div>
            ) : activeTab === "disputes" ? (
                <div className="max-w-4xl space-y-4">
                  {activeRequests.length === 0 ? (
                    <div className="glass-card p-24 rounded-2xl text-center flex flex-col items-center gap-4">
                      <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/5">
                        <ShieldCheck className="w-6 h-6 text-white/20" />
                      </div>
                      <p className="text-white/30 font-medium italic">No pending disputes found on this profile.</p>
                    </div>
                  ) : (
                    activeRequests.map((req, i) => (
                      <motion.div 
                        key={i}
                        className="glass-card p-8 rounded-2xl flex items-center justify-between group"
                      >
                        <div className="flex items-center gap-8">
                           <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                              <RefreshCw className="w-5 h-5 text-white/30" />
                           </div>
                           <div>
                              <p className="text-lg font-bold text-white tracking-tight leading-none mb-2">{req.subjectCode}</p>
                              <div className="flex items-center gap-3">
                                 <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/20">Status: Under Review</span>
                                 <span className="text-[8px] font-bold uppercase tracking-[0.2em] text-white/20">Escrow: {req.fee || "0.5"} ETH</span>
                              </div>
                           </div>
                        </div>
                        <div className="text-right">
                           <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-white/40">Baseline: {req.oldMarks}</span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
            ) : (
                <div className="glass-card rounded-2xl overflow-hidden border border-white/5">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/5">
                        <th className="px-8 py-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">Transaction Sequence</th>
                        <th className="px-8 py-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">EntityType</th>
                        <th className="px-8 py-4 text-[9px] font-bold uppercase tracking-[0.3em] text-white/20">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-8 py-8">
                             <span className="text-[10px] font-mono text-white/30">0x{"7a3b2c9d"}...</span>
                          </td>
                          <td className="px-8 py-8">
                             <span className="text-xs font-bold uppercase tracking-tighter text-white/60">Core.Protocol.Ledger</span>
                          </td>
                          <td className="px-8 py-8">
                             <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                                <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40">Confirmed</span>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

