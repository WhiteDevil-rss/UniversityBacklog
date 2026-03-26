/* eslint-disable */
"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useWeb3, MOCK_ACCOUNTS } from "@/hooks/useWeb3";
import { useContract } from "@/hooks/useContract";
import { ethers } from "ethers";
import { 
  Database, 
  Users, 
  Activity, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight,
  Filter,
  Search,
  MoreVertical,
  Fingerprint,
  RefreshCw,
  Zap,
  Layout as LayoutIcon,
  FileText
} from "lucide-react";

export default function AdminPortal() {
  const { account, role, isMock, setMockAccount } = useWeb3();
  const contract = useContract();
  
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [procLoading, setProcLoading] = useState<number | null>(null);
  const [inputMarks, setInputMarks] = useState<Record<number, string>>({});

  const fetchRequests = async () => {
    if (isMock) {
        setLoading(true);
        try {
            const res = await fetch("/api/requests");
            const data = await res.json();
            // Map the API output to the format expected by the frontend
            const mappedReqs = data.requests
                .filter((r: any) => r.status === "UNDER_REVALUATION")
                .map((r: any) => ({
                    id: r.id,
                    student: r.student,
                    subjectCode: r.subjectCode,
                    oldMarks: r.currentMarks,
                    fee: r.feePaid
                }));
            setRequests(mappedReqs);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
        return;
    }
    if (!contract) return;
    setLoading(true);
    try {
        const count = await contract.requestCount();
        const reqs = [];
        for (let i = 0; i < Number(count); i++) {
            const req = await contract.revaluationRequests(i);
            if (!req.isResolved) {
                reqs.push({
                    id: i,
                    student: req.student,
                    subjectCode: req.subjectCode,
                    oldMarks: Number(req.oldMarks),
                    fee: ethers.formatEther(req.feePaid)
                });
            }
        }
        setRequests(reqs);
        setLoading(false);
    } catch (e) {
        console.error(e);
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [contract, isMock]);

  const handleResolve = async (id: number, newMarks: number) => {
    if (isMock) {
        setProcLoading(id);
        try {
            await fetch("/api/resolve", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId: id, newMarks })
            });
            fetchRequests();
        } catch (e) {
            console.error(e);
        }
        setProcLoading(null);
        return;
    }
    if (!contract) return;
    setProcLoading(id);
    try {
        const tx = await contract.resolveRevaluation(id, newMarks);
        await tx.wait();
        fetchRequests();
    } catch (e) {
        console.error(e);
    }
    setProcLoading(null);
  };

  if (role !== "ADMIN") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32 gap-10 text-center">
        <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center border border-white/10 shadow-inner">
          <ShieldAlert className="w-10 h-10 text-white/20" />
        </div>
        <div className="flex flex-col gap-4">
            <h2 className="text-5xl font-black text-white italic tracking-tighter uppercase leading-none">Access <br /><span className="text-primary">Restricted</span></h2>
            <p className="text-white/40 max-w-sm mx-auto text-lg font-medium font-outfit leading-relaxed">This terminal is restricted to university administrative identities only.</p>
        </div>
        {isMock && (
             <button 
                onClick={() => setMockAccount(MOCK_ACCOUNTS.ADMIN)}
                className="btn-primary px-10 py-5 text-sm font-black uppercase tracking-widest"
            >
                Connect Admin Vault
            </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col pt-12 pb-32">
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-10 pb-24 h-full">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-24 relative">
          <div className="absolute top-[-50%] left-[-5%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
               <div className="w-1.5 h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
               <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 italic">University Protocol • Governance OS</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none mb-6">Network <br /><span className="text-white/20 not-italic tracking-widest">Governor</span> Terminal</h1>
            <p className="text-white/40 text-lg md:text-xl font-medium font-outfit max-w-2xl leading-relaxed">Orchestrating autonomous resolution, dispute settlement, and network consensus.</p>
          </div>
          
          <div className="flex items-center gap-6 relative z-10">
             <div className="bg-white/[0.03] px-8 py-5 rounded-[2rem] border border-white/10 backdrop-blur-md shadow-inner flex items-center gap-5">
                <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                <div className="flex flex-col">
                   <span className="text-[9px] font-black uppercase tracking-widest text-white/20 mb-0.5">Network Load</span>
                   <span className="text-xs font-black uppercase tracking-tighter text-white">1.4ms Latency</span>
                </div>
             </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-24 relative z-10">
          {[
            { label: "Pending Resolve", value: requests.length, icon: Activity, color: "text-primary" },
            { label: "Active Nodes", value: "142", icon: Zap, color: "text-blue-400" },
            { label: "Chain Validations", value: "24.2k", icon: ShieldAlert, color: "text-red-400" },
            { label: "System Health", value: "Stable", icon: Database, color: "text-green-400" }
          ].map((stat, i) => (
            <div key={i} className="glass-card p-10 rounded-2xl border border-white/10 flex flex-col gap-8 group hover:border-white/20 transition-all">
              <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center border border-white/5 group-hover:bg-white/10 transition-colors`}>
                <stat.icon className={`w-5 h-5 ${stat.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
              </div>
              <div className="flex flex-col gap-1">
                 <span className="text-4xl font-black tracking-tighter italic">{stat.value}</span>
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20">{stat.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Resolution Console */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 relative z-10">
           {/* List */}
           <div className="lg:col-span-2 flex flex-col gap-8">
              <div className="flex items-center justify-between mb-4">
                 <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40 italic">Incoming Applications</h3>
                 <div className="flex items-center gap-6 bg-white/[0.03] px-4 py-2 rounded-xl border border-white/10">
                    <Filter className="w-3.5 h-3.5 text-white/20 hover:text-primary cursor-pointer transition-all" />
                    <RefreshCw className="w-3.5 h-3.5 text-white/20 hover:text-primary cursor-pointer transition-all" />
                 </div>
              </div>              <div className="space-y-6">
                 {loading ? (
                    <div className="glass-card py-32 rounded-[2.5rem] text-center border border-white/10 shadow-inner">
                       <p className="text-white/20 animate-pulse font-black uppercase tracking-[0.5em] text-xs">Syncing Distributed Ledger...</p>
                    </div>
                 ) : requests.length === 0 ? (
                    <div className="glass-card py-32 rounded-[2.5rem] text-center border border-white/10 border-dashed">
                       <p className="text-white/20 font-black uppercase tracking-widest italic opacity-40">No pending resolution requests found.</p>
                    </div>
                 ) : (
                    requests.map((req, i) => (
                       <motion.div 
                          key={req.id}
                          layoutId={`req-${req.id}`}
                          className="glass-card p-12 rounded-[2.5rem] border border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-10 group hover:border-white/30 transition-all duration-500 overflow-hidden relative"
                       >
                          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                          
                          <div className="flex items-center gap-10 relative z-10">
                             <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-700">
                                <FileText className="w-7 h-7 text-white/20 group-hover:text-primary transition-colors" />
                             </div>
                             <div className="flex flex-col gap-2">
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">{req.subjectCode}</span>
                                <p className="text-xl font-black tracking-tighter text-white/80 group-hover:text-white transition-colors uppercase italic">Student: {req.student.slice(0, 14)}...</p>
                                <div className="flex flex-wrap items-center gap-4 mt-3">
                                   <div className="px-3 py-1 bg-white/5 rounded-lg border border-white/10">
                                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">Legacy Mark: <span className="text-white/60">{req.oldMarks}</span></span>
                                   </div>
                                   <div className="px-3 py-1 bg-primary/10 rounded-lg border border-primary/20">
                                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/80 text-glow-subtle">Escrow: {req.fee} ETH</span>
                                   </div>
                                </div>
                             </div>
                          </div>
 
                          <div className="flex items-center gap-4 relative z-10">
                             <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl overflow-hidden mr-4">
                                <button
                                  onClick={() => setInputMarks(prev => ({...prev, [req.id]: String(parseInt(prev[req.id] !== undefined ? prev[req.id] : String(req.oldMarks), 10) - 1)}))}
                                  className="px-4 py-4 text-white/40 hover:text-white hover:bg-white/10 transition-all font-black text-xs"
                                >-</button>
                                <input
                                   type="number"
                                   value={inputMarks[req.id] !== undefined ? inputMarks[req.id] : String(req.oldMarks)}
                                   onChange={(e) => setInputMarks(prev => ({...prev, [req.id]: e.target.value}))}
                                   className="w-16 bg-transparent text-center text-xs font-black text-white outline-none [&::-webkit-inner-spin-button]:appearance-none"
                                />
                                <button
                                  onClick={() => setInputMarks(prev => ({...prev, [req.id]: String(parseInt(prev[req.id] !== undefined ? prev[req.id] : String(req.oldMarks), 10) + 1)}))}
                                  className="px-4 py-4 text-white/40 hover:text-white hover:bg-white/10 transition-all font-black text-xs"
                                >+</button>
                              </div>
                              <button
                                 onClick={() => handleResolve(req.id, parseInt(inputMarks[req.id] !== undefined ? inputMarks[req.id] : String(req.oldMarks), 10))}
                                disabled={procLoading === req.id}
                                className="px-8 py-4 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-primary/10 hover:text-white hover:border-primary transition-all active:scale-95 shadow-xl shadow-white/5"
                             >
                                {procLoading === req.id ? "Validating..." : "Execute"}
                             </button>
                             <button
                                onClick={() => handleResolve(req.id, req.oldMarks)}
                                disabled={procLoading === req.id}
                                className="px-8 py-4 bg-white/5 text-white/40 font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl border border-white/10 hover:bg-red-500/10 hover:border-red-500/40 hover:text-red-400 transition-all active:scale-95"
                             >
                                Reject
                             </button>
                          </div>
                       </motion.div>
                    ))
                 )}
              </div>
           </div>

           {/* Sidebar Info */}
           <div className="flex flex-col gap-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-white/30 mb-2 italic">Node Activity</h3>
              <div className="glass-card p-12 rounded-[2.5rem] border border-white/10 flex flex-col gap-10 shadow-2xl backdrop-blur-3xl">
                 {[1, 2, 3].map((i) => (
                    <div key={i} className="flex gap-6 group cursor-default">
                       <div className="w-1 h-auto bg-white/5 group-hover:bg-primary transition-all duration-700 rounded-full" />
                       <div className="flex flex-col gap-2">
                          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20">Transaction Sequence ID</span>
                          <span className="text-[10px] font-mono text-white/40 truncate w-40 uppercase group-hover:text-white/60 transition-colors">0x{"9b3f8e12d"}</span>
                          <div className="flex items-center gap-2 mt-2">
                             <div className="w-1.5 h-1.5 rounded-full bg-green-500/40" />
                             <span className="text-[8px] font-black uppercase tracking-widest text-white/20">Block Confirmed</span>
                          </div>
                       </div>
                    </div>
                 ))}
                 
                 <div className="pt-8 border-t border-white/10 mt-4">
                    <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-[0.5em] text-white/40 mb-4">
                       <span>Peer Consensus</span>
                       <span className="text-primary">84%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden shadow-inner p-[1px]">
                       <div className="w-5/6 h-full bg-primary rounded-full shadow-[0_0_10px_rgba(255,255,255,0.3)] animate-pulse" />
                    </div>
                 </div>
              </div>

              <div className="glass-card p-12 rounded-[2.5rem] border border-white/10 flex flex-col gap-6 group cursor-pointer hover:border-primary/40 transition-all shadow-2xl backdrop-blur-xl">
                 <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/5 group-hover:bg-primary/20 group-hover:border-primary/30 transition-all duration-700">
                    <LayoutIcon className="w-5 h-5 text-white/20 group-hover:text-primary transition-colors" />
                 </div>
                 <h4 className="text-lg font-black uppercase tracking-tighter italic text-white/60 group-hover:text-white">System Events</h4>
                 <p className="text-[11px] text-white/30 leading-relaxed font-outfit pr-4">View granular network audit logs and resolution consensus history.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
