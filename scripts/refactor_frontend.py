import sys, re

# -------- 1. REFACIOR useWeb3.tsx --------
with open("src/hooks/useWeb3.tsx", "r") as f:
    w3 = f.read()

w3 = w3.replace('"ADMIN" | "EXAMINER" | "STUDENT"', '"ADMIN" | "STUDENT"')
w3 = re.sub(r'^\s*EXAMINER:\s*".*?",\n', '', w3, flags=re.MULTILINE)
# Remove examiner logic block
w3 = re.sub(r'\s*\} else if \(address\.toLowerCase\(\) === MOCK_ACCOUNTS\.EXAMINER\.toLowerCase\(\)\) \{\s*setRole\("EXAMINER"\);', '', w3)

with open("src/hooks/useWeb3.tsx", "w") as f:
    f.write(w3)


# -------- 2. REFACTOR Navbar.tsx --------
with open("src/components/layout/Navbar.tsx", "r") as f:
    nav = f.read()

# Update Sync link roleReq
nav = nav.replace('roleReq: ["ADMIN", "EXAMINER"]', 'roleReq: ["ADMIN"]')
# Remove Public Audit link
nav = re.sub(r'^\s*\{\s*name:\s*"Public Audit".*?\n', '', nav, flags=re.MULTILINE)
# Remove EXAMINER mock account selector logic
nav = re.sub(r'case "EXAMINER":.*?;\n', '', nav)
# Remove Examiner button in popup. It starts with <button onClick... setMockAccount(MOCK_ACCOUNTS.EXAMINER) ... </button>
# This regex removes the entire button chunk. Since it's jsx, we use an appropriate pattern
pattern_btn = r'\s*<button[^>]*onClick=\{\(\) => \{\s*setMockAccount\(MOCK_ACCOUNTS\.EXAMINER\).*?</button>'
nav = re.sub(pattern_btn, '', nav, flags=re.DOTALL)

with open("src/components/layout/Navbar.tsx", "w") as f:
    f.write(nav)

print("Frontend refactored")
