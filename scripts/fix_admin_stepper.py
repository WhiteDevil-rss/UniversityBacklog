import sys, re

with open("src/app/admin/page.tsx", "r") as f:
    content = f.read()

pattern = r'<input[\s]+type="number"[\s]+placeholder="Marks\.\.\."[\s]+value=\{inputMarks\[req\.id\] \|\| ""\}[\s]+onChange=\{\(e\) => setInputMarks\(prev => \(\{\.\.\.prev, \[req\.id\]: e\.target\.value\}\)\)\}[\s]+className="[^"]+"[\s]+/>'

replacement = r'''<div className="flex items-center bg-white/5 border border-white/10 rounded-2xl overflow-hidden mr-4">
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
                              </div>'''

new_content, count = re.subn(pattern, replacement, content)

if count > 0:
    old_btn = r'onClick=\{\(\) => handleResolve\(req\.id, parseInt\(inputMarks\[req\.id\] \|\| "0", 10\)\)\}'
    new_btn = r'onClick={() => handleResolve(req.id, parseInt(inputMarks[req.id] !== undefined ? inputMarks[req.id] : String(req.oldMarks), 10))}'
    new_content = re.sub(old_btn, new_btn, new_content)
    
    old_disable = r'disabled=\{procLoading === req\.id \|\| !inputMarks\[req\.id\]\}'
    new_disable = r'disabled={procLoading === req.id}'
    new_content = re.sub(old_disable, new_disable, new_content)
    
    with open("src/app/admin/page.tsx", "w") as f:
        f.write(new_content)
    print("Success")
else:
    print("Pattern not found")
