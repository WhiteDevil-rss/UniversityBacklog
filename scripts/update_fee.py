import sys, os

def replace_in_file(path, old, new):
    with open(path, "r") as f:
        content = f.read()
    new_content = content.replace(old, new)
    with open(path, "w") as f:
        f.write(new_content)

replace_in_file("contracts/UniversityBacklog.sol", "0.01 ether", "0.5 ether")
replace_in_file("src/app/api/requests/route.ts", '"0.01"', '"0.5"')
replace_in_file("src/app/api/resolve/route.ts", '"0.01"', '"0.5"')

# dashboard
replace_in_file("src/app/dashboard/page.tsx", '"0.01"', '"0.5"')

# revaluation
replace_in_file("src/app/revaluation/page.tsx", '"0.01"', '"0.5"')
replace_in_file("src/app/revaluation/page.tsx", ">0.01 <", ">0.5 <")
replace_in_file("src/app/revaluation/page.tsx", "of 0.01 ETH", "of 0.5 ETH")

print("All fees updated to 0.5")
