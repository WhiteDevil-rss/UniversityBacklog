import sys, re

with open("contracts/UniversityBacklog.sol", "r") as f:
    content = f.read()

# Add treasury variable
pattern_state = r'(uint256 public nextRequestId;)'
replace_state = r'\1\n    address public treasury;'
new_content = re.sub(pattern_state, replace_state, content)

# Add constructor assignment
pattern_constructor = r'(_grantRole\(ADMIN_ROLE, admin\);)'
replace_constructor = r'\1\n        treasury = admin;'
new_content = re.sub(pattern_constructor, replace_constructor, new_content)

# Update else block in resolveRevaluation
pattern_else = r'''(\} else \{
            res\.status = Status\.COMPLETED;)
        \}'''

replace_else = r'''\1
            (bool success, ) = payable(treasury).call{value: req.feePaid}("");
            require(success, "Transfer to treasury failed");
        }'''

new_content = re.sub(pattern_else, replace_else, new_content)

with open("contracts/UniversityBacklog.sol", "w") as f:
    f.write(new_content)

print("Contract updated")
