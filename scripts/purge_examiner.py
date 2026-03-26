import re

# 1. useWeb3.tsx
with open("src/hooks/useWeb3.tsx", "r") as f: content = f.read()
content = re.sub(r'\s*EXAMINER:\s*".*?"', '', content)
# remove trailing comma after STUDENT if present
content = re.sub(r'STUDENT:\s*".*?",?', r'STUDENT: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"', content) # Just enforce exact dict
with open("src/hooks/useWeb3.tsx", "w") as f: f.write(content)

# 2. Navbar.tsx
with open("src/components/layout/Navbar.tsx", "r") as f: content = f.read()
# Completely remove the Examiner dictionary from the array
pattern = r'\{\s*label:\s*"College Examiner"[\s\S]*?\},'
content = re.sub(pattern, '', content)
with open("src/components/layout/Navbar.tsx", "w") as f: f.write(content)

# 3. dashboard/page.tsx
with open("src/app/dashboard/page.tsx", "r") as f: content = f.read()
content = content.replace('if (role === "ADMIN" || role === "EXAMINER")', 'if (role === "ADMIN")')
with open("src/app/dashboard/page.tsx", "w") as f: f.write(content)

# 4. admin/page.tsx
with open("src/app/admin/page.tsx", "r") as f: content = f.read()
content = content.replace('if (role !== "ADMIN" && role !== "EXAMINER") {', 'if (role !== "ADMIN") {')
content = content.replace('administrative and examiner identities', 'university administrative identities')
with open("src/app/admin/page.tsx", "w") as f: f.write(content)

print("Purge completed")
