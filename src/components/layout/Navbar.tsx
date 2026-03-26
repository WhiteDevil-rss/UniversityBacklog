/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWeb3, MOCK_ACCOUNTS } from "@/hooks/useWeb3";
import { 
  Menu, 
  X, 
  Wallet, 
  ShieldCheck, 
  LayoutDashboard, 
  History, 
  User,
  GraduationCap,
  Fingerprint,
  Zap,
  ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const pathname = usePathname();
  const { account, connectWallet, role, setMockAccount, isMock } = useWeb3();

  const [balance, setBalance] = useState("0");

  useEffect(() => {
    if (isMock && account) {
      fetch(`/api/balance?address=${account}`)
        .then(res => res.json())
        .then(data => setBalance(data.balance))
        .catch(console.error);
    }
  }, [account, isMock, pathname]);

  const navLinks = [
    { name: "Terminal", href: "/", icon: ShieldCheck },
    { name: "Vault", href: "/dashboard", icon: LayoutDashboard },
    { name: "Sync", href: "/admin", icon: History, roleReq: ["ADMIN"] },
  ];

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getRoleBadge = (r: string) => {
    switch (r) {
      case "ADMIN": return { label: "Protocol Admin", color: "text-red-400 bg-red-400/10 border-red-400/20" };
            default: return { label: "Student Identity", color: "text-primary bg-primary/10 border-primary/20" };
    }
  };

  const roles = [
    { 
      label: "University Admin", 
      role: "ADMIN", 
      addr: MOCK_ACCOUNTS.ADMIN, 
      icon: ShieldCheck,
      desc: "Full Oversight",
      details: "Manage protocols, resolve disputes, and monitor global ledger integrity." 
    },
    
    { 
      label: "Regular Student", 
      role: "STUDENT", 
      addr: MOCK_ACCOUNTS.STUDENT, 
      icon: GraduationCap,
      desc: "Protocol Participant",
      details: "Access personal vault, apply for rechecking, and verify academic credentials." 
    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-6 font-outfit">
      <div className="max-w-7xl mx-auto flex items-center justify-between glass px-8 py-5 rounded-[2.5rem] border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.3)] backdrop-blur-2xl">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="bg-primary/20 p-2 rounded-xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-lg shadow-primary/20 animate-neon">
             <Zap className="w-6 h-6 text-primary fill-primary" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xl font-black text-white tracking-tighter leading-none italic uppercase text-glow">UniChain</span>
            <span className="text-[8px] font-black uppercase tracking-[0.4em] text-white/30 pl-0.5">Academic Ledger</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => {
            if (link.roleReq && !link.roleReq.includes(role || "")) return null;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all duration-500 relative group ${
                  isActive ? "text-white" : "text-white/60 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="nav-bg"
                    className="absolute inset-0 bg-white/5 rounded-2xl border border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.05)] -z-10" 
                  />
                )}
                <div className="relative">
                  <link.icon className={`w-4 h-4 transition-transform duration-500 ${isActive ? 'text-primary scale-110' : 'text-white/20 group-hover:scale-110'}`} />
                  {isActive && <div className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-primary rounded-full animate-heartbeat" />}
                </div>
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Wallet Section */}
        <div className="hidden md:flex items-center gap-4">
          {account ? (
            <button 
              onClick={() => setShowModal(true)}
              className="glass p-1.5 pl-5 rounded-2xl border-white/10 flex items-center gap-4 group hover:border-primary/50 transition-all shadow-inner"
            >
               <div className="flex flex-col items-end">
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,1)]" />
                   <span className="text-[10px] font-black text-white italic uppercase tracking-tighter leading-none">{getRoleBadge(role || "").label}</span>
                 </div>
                 <div className="flex items-center gap-2">
                   {isMock && <span className="text-[10px] font-black text-primary animate-pulse">{balance} ETH</span>}
                   <span className="text-[10px] font-mono text-white/30 group-hover:text-primary transition-colors">{truncateAddress(account)}</span>
                 </div>
              </div>
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center group-hover:bg-primary transition-colors group-active:scale-90 overflow-hidden">
                 <User className="w-5 h-5 text-white/40 group-hover:text-white" />
              </div>
            </button>
          ) : (
            <button 
              onClick={() => setShowModal(true)}
              className="btn-primary flex items-center gap-3 px-8 group overflow-hidden"
            >
              <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20 -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
              <Wallet className="w-5 h-5 group-hover:-rotate-12 transition-transform" />
              <span className="text-sm font-black uppercase tracking-widest">Identify Node</span>
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button 
            onClick={() => setIsOpen(!isOpen)} 
            className="p-3 glass rounded-2xl border-white/10 hover:bg-white/10 transition-colors"
          >
            {isOpen ? <X className="w-6 h-6 text-white" /> : <Menu className="w-6 h-6 text-white" />}
          </button>
        </div>
      </div>

      {/* Identity Selection Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 md:p-12">
             <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setShowModal(false)}
               className="absolute inset-0 bg-background/80 backdrop-blur-3xl"
             />
             
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 30 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.9, y: 30 }}
               className="relative w-full max-w-5xl glass-card rounded-[4rem] border-white/10 p-12 md:p-20 overflow-hidden shadow-[0_100px_200px_rgba(0,0,0,0.8)]"
             >
                <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none pr-32 pt-32">
                   <ShieldAlert className="w-[400px] h-[400px]" />
                </div>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 mb-16 relative z-10">
                   <div>
                      <div className="flex items-center gap-4 mb-6">
                         <div className="w-1.5 h-10 bg-primary rounded-full" />
                         <span className="text-primary font-black uppercase tracking-[0.5em] text-[10px]">Security Gateway</span>
                      </div>
                      <h2 className="text-5xl md:text-7xl font-black text-white italic tracking-tighter uppercase leading-none">Authentication <br /><span className="text-primary tracking-widest">Context</span></h2>
                   </div>
                   <button onClick={() => setShowModal(false)} className="bg-white/5 p-4 rounded-full hover:bg-white/10 transition-all group">
                      <X className="w-8 h-8 text-white/50 group-hover:text-white group-hover:rotate-90 transition-all duration-500" />
                   </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                  {roles.map((mock) => (
                    <button
                      key={mock.role}
                      onClick={() => {
                        setMockAccount(mock.addr);
                        setShowModal(false);
                      }}
                      className={`glass-card p-10 rounded-[3rem] text-left transition-all duration-700 border flex flex-col gap-8 group/card relative overflow-hidden ${
                         account?.toLowerCase() === mock.addr.toLowerCase() 
                         ? "border-primary bg-primary/10 shadow-[0_40px_80px_rgba(139,92,246,0.15)] ring-4 ring-primary/10" 
                         : "border-white/5 hover:border-primary/30 hover:bg-white/5"
                      }`}
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-1000" />
                      
                      <div className="flex items-center justify-between">
                         <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-700 ${account?.toLowerCase() === mock.addr.toLowerCase() ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/5 text-muted-foreground group-hover/card:bg-primary/20 group-hover/card:text-primary shadow-inner'}`}>
                            <mock.icon className="w-8 h-8 group-hover/card:scale-110 transition-transform" />
                         </div>
                         {account?.toLowerCase() === mock.addr.toLowerCase() && (
                            <div className="px-4 py-1.5 bg-primary rounded-lg text-[8px] font-black uppercase tracking-widest text-white shadow-lg shadow-primary/20">Active Node</div>
                         )}
                      </div>

                      <div>
                         <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60 mb-2 block">{mock.desc}</span>
                         <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none mb-4">{mock.label}</h3>
                         <p className="text-xs text-muted-foreground leading-relaxed font-medium font-outfit pr-4">{mock.details}</p>
                      </div>

                      <div className="flex items-center gap-3 pt-4 opacity-30 group-hover/card:opacity-100 transition-opacity">
                         <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                         <span className="text-[8px] font-mono text-white/50 uppercase tracking-widest">{mock.addr.slice(0, 16)}...</span>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="mt-16 text-center">
                   <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20">Consensus Engine Genesis-V.1.4.2</p>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            className="md:hidden absolute top-32 left-6 right-6 glass-card p-10 rounded-[3rem] border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.6)] z-40 backdrop-blur-3xl"
          >
            <div className="flex flex-col gap-8">
              {navLinks.map((link) => {
                if (link.roleReq && !link.roleReq.includes(role || "")) return null;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="flex justify-between items-center group text-left"
                  >
                    <div className="flex items-center gap-6">
                       <link.icon className={`w-7 h-7 ${isActive ? 'text-primary' : 'text-white/20 group-hover:text-white transition-colors'}`} />
                       <span className={`text-4xl font-black italic tracking-tighter uppercase transition-colors ${isActive ? 'text-white' : 'text-white/30 group-hover:text-white'}`}>{link.name}</span>
                    </div>
                    {isActive && <div className="w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_rgba(139,92,246,1)]" />}
                  </Link>
                );
              })}
              
              <div className="h-px bg-white/5 my-4" />
              
              <button 
                onClick={() => {
                  setShowModal(true);
                  setIsOpen(false);
                }}
                className="btn-primary w-full py-6 rounded-[2rem] text-sm font-black uppercase tracking-widest flex items-center justify-center gap-4"
              >
                <Fingerprint className="w-6 h-6" />
                {account ? "Switch Identity" : "Identify Node"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
