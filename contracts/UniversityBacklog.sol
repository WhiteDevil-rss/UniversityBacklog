// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title UniversityBacklog
 * @dev Manages student results, revaluation requests, and automated refunds/penalties.
 */
contract UniversityBacklog is AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    enum Status { NONE, PUBLISHED, UNDER_REVALUATION, COMPLETED, REFUNDED }

    struct Result {
        uint256 marks;
        string subjectCode;
        Status status;
        bytes32 dataHash; // Hashed metadata (e.g., student name, batch) for off-chain verification
    }

    struct RevaluationRequest {
        address student;
        string subjectCode;
        uint256 feePaid;
        bool isResolved;
        uint256 requestId;
    }

    mapping(address => mapping(string => Result)) public results;
    mapping(uint256 => RevaluationRequest) public requests;
    uint256 public nextRequestId;

    address public treasury;
    uint256 public revaluationFee = 0.5 ether;
    uint256 public constant MARKS_THRESHOLD = 2;
    uint256 public constant PASS_MARK = 33;

    event ResultPublished(address indexed student, string subjectCode, uint256 marks, bytes32 dataHash);
    event RevaluationRequested(uint256 indexed requestId, address indexed student, string subjectCode);
    event RevaluationResolved(uint256 indexed requestId, uint256 oldMarks, uint256 newMarks, bool refunded);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        treasury = admin;
    }

    /**
     * @dev Publish or update a student's result.
     */
    function publishResult(
        address student,
        string calldata subjectCode,
        uint256 marks,
        bytes32 dataHash
    ) external onlyRole(ADMIN_ROLE) {
        results[student][subjectCode] = Result({
            marks: marks,
            subjectCode: subjectCode,
            status: Status.PUBLISHED,
            dataHash: dataHash
        });

        emit ResultPublished(student, subjectCode, marks, dataHash);
    }

    /**
     * @dev Students apply for revaluation by paying the fee.
     */
    function applyForRevaluation(string memory subjectCode) external payable {
        require(results[msg.sender][subjectCode].status == Status.PUBLISHED, "Result not published or already under revaluation");
        require(msg.value >= revaluationFee, "Insufficient fee");

        results[msg.sender][subjectCode].status = Status.UNDER_REVALUATION;
        
        requests[nextRequestId] = RevaluationRequest({
            student: msg.sender,
            subjectCode: subjectCode,
            feePaid: msg.value,
            isResolved: false,
            requestId: nextRequestId
        });

        emit RevaluationRequested(nextRequestId, msg.sender, subjectCode);
        nextRequestId++;
    }

    /**
     * @dev Admins resolve revaluation requests.
     */
    function resolveRevaluation(uint256 requestId, uint256 newMarks) external onlyRole(ADMIN_ROLE) {
        RevaluationRequest storage req = requests[requestId];
        require(!req.isResolved, "Already resolved");
        
        Result storage res = results[req.student][req.subjectCode];
        uint256 oldMarks = res.marks;
        
        res.marks = newMarks;
        req.isResolved = true;

        bool refund = false;
        
        // Case 1: Fail -> Pass
        // Case 2: Marks increase > THRESHOLD (More than 2 marks)
        if ((oldMarks < PASS_MARK && newMarks >= PASS_MARK) || (newMarks > oldMarks + MARKS_THRESHOLD)) {
            refund = true;
            res.status = Status.REFUNDED;
            
            // Refund student
            (bool success, ) = payable(req.student).call{value: req.feePaid}("");
            require(success, "Refund failed");
        } else {
            res.status = Status.COMPLETED;
            (bool success, ) = payable(treasury).call{value: req.feePaid}("");
            require(success, "Transfer to treasury failed");
        }

        emit RevaluationResolved(requestId, oldMarks, newMarks, refund);
    }

    /**
     * @dev Set the revaluation fee.
     */
    function setRevaluationFee(uint256 newFee) external onlyRole(ADMIN_ROLE) {
        revaluationFee = newFee;
    }
}
