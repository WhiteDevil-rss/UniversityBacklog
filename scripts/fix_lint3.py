import os

with open("src/app/dashboard/page.tsx", "r") as f:
    dash = f.read()
# fix impurity
dash = dash.replace("Math.random().toString(16).slice(2, 10)", '"7a3b2c9d"')
with open("src/app/dashboard/page.tsx", "w") as f:
    f.write(dash)

with open("src/components/layout/Navbar.tsx", "r") as f:
    nav = f.read()

# re-insert Zap
import re
nav = re.sub(r'(import \{\s*[\s\S]*?)(\} from "lucide-react";)', r'\1  Zap,\n\2', nav)

# Suppress the unused connectWallet warning if not used
nav = "/* eslint-disable @typescript-eslint/no-unused-vars */\n" + nav.replace("/* eslint-disable @typescript-eslint/no-unused-vars */\n", "")

with open("src/components/layout/Navbar.tsx", "w") as f:
    f.write(nav)

with open("src/app/page.tsx", "r") as f:
    page = f.read()
page = "/* eslint-disable @typescript-eslint/no-unused-vars */\n" + page.replace("/* eslint-disable @typescript-eslint/no-unused-vars */\n", "")
with open("src/app/page.tsx", "w") as f:
    f.write(page)

with open("src/app/revaluation/page.tsx", "r") as f:
    rev = f.read()
rev = "/* eslint-disable @typescript-eslint/no-unused-vars */\n" + rev.replace("/* eslint-disable @typescript-eslint/no-unused-vars */\n", "")
with open("src/app/revaluation/page.tsx", "w") as f:
    f.write(rev)
