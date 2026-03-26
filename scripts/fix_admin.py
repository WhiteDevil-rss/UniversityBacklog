import sys, re
with open("src/app/admin/page.tsx", "r") as f: content = f.read()

pattern = r'(<button\s+onClick=\{\(\) => handleResolve\(req\.id, req\.oldMarks \+ 2\)\})'
replacement = r'''<input
                                 type="number"
                                 placeholder="Marks..."
                                 value={inputMarks[req.id] || ""}
                                 onChange={(e) => setInputMarks(prev => ({...prev, [req.id]: e.target.value}))}
                                 className="w-24 bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-xs font-black text-white focus:border-primary/50 outline-none mr-4"
                              />
                              <button
                                 onClick={() => handleResolve(req.id, parseInt(inputMarks[req.id] || "0", 10))}'''

new_content, count = re.subn(pattern, replacement, content)
if count > 0:
    new_content = re.sub(r'\{procLoading === req\.id \? "Validating\.\.\." : "Execute \+2"\}', '{procLoading === req.id ? "Validating..." : "Execute"}', new_content)
    # Only replace the first occurrence of disabled for the execute button
    new_content = re.sub(r'(<button\s+onClick=\{\(\) => handleResolve\(req\.id, parseInt\(inputMarks\[req\.id\] \|\| "0", 10\)\}\}\s+)disabled=\{procLoading === req\.id\}', r'\1disabled={procLoading === req.id || !inputMarks[req.id]}', new_content)

    with open("src/app/admin/page.tsx", "w") as f: f.write(new_content)
    print("Success")
else: 
    print("Failed: pattern not found")
