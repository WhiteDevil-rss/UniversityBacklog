/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  RefreshCw, 
  Lock, 
  Globe,
  Database,
  Fingerprint,
  CheckCircle,
  Layout
} from "lucide-react";
import Link from "next/link";

const fadeIn = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center text-center px-6 py-20 overflow-hidden">
        {/* Decorative background for hero */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-6xl aspect-square bg-primary/5 rounded-full blur-[160px] pointer-events-none" />
        
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={fadeIn}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-8 relative z-10"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md mb-2 shadow-inner"
          >
            <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/50">University Protocol v2.5 • Mainnet</span>
          </motion.div>

          <h1 className="text-7xl md:text-9xl font-black tracking-tighter max-w-5xl leading-[0.9] uppercase italic">
            Academic <br />
            <span className="text-white/20 not-italic tracking-widest">Integrity</span> <br />
            Redefined.
          </h1>

          <p className="text-white/40 text-lg md:text-xl max-w-2xl leading-relaxed font-medium font-outfit">
            Eliminate administrative entropy with a tamper-proof architecture 
            for fair evaluation and autonomous settlement on the blockchain.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6 mt-10">
            <Link href="/dashboard" className="btn-primary flex items-center gap-3 px-10 py-5 transition-all hover:scale-[1.05] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]">
              Initialize Profile <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link href="/results" className="btn-secondary px-10 py-5 transition-all hover:bg-white/10 hover:border-white/20">
              Audit Public Ledger
            </Link>
          </div>
        </motion.div>

        {/* Subtle Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="w-full max-w-5xl mt-32 p-1 bg-white/10 rounded-2xl overflow-hidden sm:block hidden"
        >
          <div className="bg-black rounded-[14px] p-12 flex flex-col gap-12 border border-white/5">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
                <div className="w-2.5 h-2.5 rounded-full bg-white/10" />
              </div>
              <div className="px-4 py-1 rounded-full border border-white/10 text-[9px] font-bold uppercase tracking-widest text-white/30">
                System Health: Optimal
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-12">
              {[
                { label: "Total Transactions", value: "2.4M", icon: Database },
                { label: "Resolution Speed", value: "0.4s", icon: Zap },
                { label: "Ledger Security", value: "99.9%", icon: ShieldCheck }
              ].map((stat, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <stat.icon className="w-5 h-5 text-white/20 mb-2" />
                  <span className="text-3xl font-bold">{stat.value}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white/30">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Benefits Content */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-32 md:py-48 grid grid-cols-1 md:grid-cols-2 gap-20 md:gap-32 relative">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="flex flex-col justify-center gap-8 relative z-10">
          <div className="w-16 h-1 bg-primary/50 rounded-full" />
          <h2 className="text-5xl md:text-7xl font-black tracking-tight leading-[0.9] uppercase italic">Engineering <br /> <span className="text-white/20 not-italic">Trust</span> for All.</h2>
          <p className="text-white/40 text-lg md:text-xl leading-relaxed font-medium font-outfit">
            Our protocol ensures that every academic record is cryptographically signed and independently verifiable on the public ledger, eliminating manual errors and bias.
          </p>
          <ul className="flex flex-col gap-6 mt-4">
            {[
              "Autonomous Escrow Settlement",
              "Verified Grade Integrity",
              "Public Transparency Nodes"
            ].map((item, i) => (
              <motion.li 
                key={i} 
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 text-sm md:text-base font-black uppercase tracking-widest italic"
              >
                <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center border border-white/10">
                  <CheckCircle className="w-3.5 h-3.5 text-primary" />
                </div>
                {item}
              </motion.li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-8 relative z-10">
          {[
            { 
              title: "On-Chain Escrow", 
              desc: "Security for both students and institutions through trustless fund locking and automated release upon verification.",
              icon: Lock
            },
            { 
              title: "Instant Verification", 
              desc: "Cryptographic proof provided instantly via decentralized consensus, accessible globally for employers and universities.",
              icon: Fingerprint
            },
            { 
              title: "Governance Model", 
              desc: "A balanced ecosystem where everyone is held accountable by the protocol, with built-in dispute resolution paths.",
              icon: Layout
            }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-card p-10 rounded-[2rem] flex flex-col gap-6 group hover:border-primary/30 transition-all duration-500"
            >
              <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:bg-primary/10 group-hover:border-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-white/40 group-hover:text-primary transition-colors" />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter">{feature.title}</h3>
                <p className="text-sm text-white/30 leading-relaxed font-medium font-outfit">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 md:px-10 pb-32 md:pb-48">
        <div className="max-w-7xl mx-auto py-24 md:py-32 px-8 md:px-12 rounded-[4rem] bg-white/[0.02] border border-white/5 flex flex-col items-center text-center gap-10 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
          <h2 className="text-5xl md:text-8xl font-black tracking-tighter uppercase italic relative z-10 leading-[0.85]">Ready to Secure <br /> Your <span className="text-white/20 not-italic">Records?</span></h2>
          <p className="text-white/30 max-w-md text-lg md:text-xl font-medium font-outfit relative z-10">Join the network and manage your academic future with cryptographic certainty.</p>
          <Link href="/dashboard" className="btn-primary px-12 py-6 text-base font-black uppercase tracking-widest relative z-10 hover:scale-105 hover:shadow-[0_20px_40px_rgba(255,255,255,0.1)] transition-all">Get Started Today</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-16 px-6 md:px-10 flex flex-col md:flex-row justify-between items-center gap-12 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="bg-white/5 p-2 rounded-lg border border-white/10">
            <Zap className="w-5 h-5 text-white/40" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-white/20">© 2026 UniChain Protocol Labs</span>
        </div>
        <div className="flex flex-wrap justify-center gap-8 md:gap-12">
          {["Documentation", "System Status", "Privacy", "Security Audit"].map((link) => (
            <span key={link} className="text-[10px] font-black uppercase tracking-[0.3em] text-white/20 cursor-pointer hover:text-white transition-all hover:tracking-[0.4em]">{link}</span>
          ))}
        </div>
      </footer>
    </div>
  );
}
