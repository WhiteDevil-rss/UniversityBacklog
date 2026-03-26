import sys, re

with open("contracts/UniversityBacklog.sol", "r") as f:
    content = f.read()

# 1. Remove EXAMINER_ROLE
content = re.sub(r'^\s*bytes32 public constant EXAMINER_ROLE.*?\n', '', content, flags=re.MULTILINE)

# 2. Remove address examiner from Result struct
content = re.sub(r'^\s*address examiner;\n', '', content, flags=re.MULTILINE)

# 3. Remove examinerPenalties
content = re.sub(r'^\s*mapping\(address => uint256\) public examinerPenalties;\n', '', content, flags=re.MULTILINE)
content = re.sub(r'^\s*uint256 public constant PENALTY_AMOUNT = 0\.005 ether;\n', '', content, flags=re.MULTILINE)

# 4. Remove PenaltyApplied event
content = re.sub(r'^\s*event PenaltyApplied.*?\n', '', content, flags=re.MULTILINE)

# 5. Update RevaluationResolved event
content = re.sub(r'(event RevaluationResolved\(.*?), address examiner(\);)', r'\1\2', content)

# 6. Update publishResult
content = re.sub(r'(function publishResult\([^)]*?),.*?address examiner(\n\s*\))', r'\1\2', content, flags=re.DOTALL)
content = re.sub(r'^\s*res\.examiner = examiner;\n', '', content, flags=re.MULTILINE)

# 7. Update resolveRevaluation
content = re.sub(r'\|\| hasRole\(EXAMINER_ROLE, msg\.sender\)', '', content)
content = re.sub(r'^\s*address originalExaminer = res\.examiner;\n', '', content, flags=re.MULTILINE)
content = re.sub(r'^\s*examinerPenalties\[originalExaminer\].*?\n', '', content, flags=re.MULTILINE)
content = re.sub(r'^\s*emit PenaltyApplied.*?\n', '', content, flags=re.MULTILINE)
content = re.sub(r'(emit RevaluationResolved\(.*?refund), originalExaminer(\);)', r'\1\2', content)
content = re.sub(r'Examiners or Admins resolve', 'Admins resolve', content)

# Optional: Clean up emit ResultPublished call if examiner was used there, but examiner wasn't.

with open("contracts/UniversityBacklog.sol", "w") as f:
    f.write(content)

print("Contract refactored")
