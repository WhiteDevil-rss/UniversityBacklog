import sys
content = open("src/app/admin/page.tsx").read()
old_button = """                              <button
                                 onClick={() => handleResolve(req.id, req.oldMarks + 2)}
                                 disabled={procLoading === req.id}
                                 className="px-8 py-4 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-primary/10 hover:text-white hover:border-primary transition-all active:scale-95 shadow-xl shadow-white/5"
                              >
                                 {procLoading === req.id ? "Validating..." : "Execute +2"}
                              </button>"""

new_button = """                              <input
                                 type="number"
                                 placeholder="Marks..."
                                 value={inputMarks[req.id] || ""}
                                 onChange={(e) => setInputMarks(prev => ({...prev, [req.id]: e.target.value}))}
                                 className="w-24 bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-xs font-black text-white focus:border-primary/50 outline-none"
                              />
                              <button
                                 onClick={() => handleResolve(req.id, parseInt(inputMarks[req.id] || "0", 10))}
                                 disabled={procLoading === req.id || !inputMarks[req.id]}
                                 className="px-8 py-4 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-2xl hover:bg-primary/10 hover:text-white hover:border-primary transition-all active:scale-95 shadow-xl shadow-white/5 disabled:opacity-50"
                              >
                                 {procLoading === req.id ? "Validating..." : "Execute"}
                              </button>"""

if old_button in content:
    open("src/app/admin/page.tsx", "w").write(content.replace(old_button, new_button))
    print("Success")
else:
    print("Failed")
