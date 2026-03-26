/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { expect } from "chai";
import hardhat from "hardhat";
const { ethers } = hardhat;

describe("UniversityBacklog", function () {
  let universityBacklog;
  let owner;
  let student;
  let examiner;
  let admin;

  const REVALUATION_FEE = ethers.parseEther("0.01");
  const PENALTY_AMOUNT = ethers.parseEther("0.005");
  const SUBJECT_CODE = "CS101";

  beforeEach(async function () {
    [owner, student, examiner, admin] = await ethers.getSigners();
    const UniversityBacklog = await ethers.getContractFactory("UniversityBacklog");
    universityBacklog = await UniversityBacklog.deploy(admin.address);
    
    // Grant roles
    const EXAMINER_ROLE = await universityBacklog.EXAMINER_ROLE();
    await universityBacklog.connect(admin).grantExaminerRole(examiner.address);
  });

  describe("Deployment", function () {
    it("Should set the right admin", async function () {
      expect(await universityBacklog.hasRole(await universityBacklog.ADMIN_ROLE(), admin.address)).to.equal(true);
    });
  });

  describe("Result Publishing", function () {
    it("Should allow admin to publish results", async function () {
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes("Metadata"));
      await universityBacklog.connect(admin).publishResult(student.address, SUBJECT_CODE, 30, dataHash, examiner.address);
      
      const res = await universityBacklog.results(student.address, SUBJECT_CODE);
      expect(res.marks).to.equal(30n);
      expect(res.status).to.equal(1n); // PUBLISHED
    });

    it("Should fail if examiner does not have role", async function () {
      const dataHash = ethers.keccak256(ethers.toUtf8Bytes("Metadata"));
      await expect(
        universityBacklog.connect(admin).publishResult(student.address, SUBJECT_CODE, 30, dataHash, owner.address)
      ).to.be.revertedWith("Examiner must have the EXAMINER_ROLE");
    });
  });

  describe("Revaluation Process", function () {
    const dataHash = ethers.keccak256(ethers.toUtf8Bytes("Metadata"));

    beforeEach(async function () {
      await universityBacklog.connect(admin).publishResult(student.address, SUBJECT_CODE, 30, dataHash, examiner.address);
    });

    it("Should allow student to apply for revaluation", async function () {
      await universityBacklog.connect(student).applyForRevaluation(SUBJECT_CODE, { value: REVALUATION_FEE });
      const res = await universityBacklog.results(student.address, SUBJECT_CODE);
      expect(res.status).to.equal(2n); // UNDER_REVALUATION
    });

    it("Should trigger refund and penalty on Fail -> Pass", async function () {
      await universityBacklog.connect(student).applyForRevaluation(SUBJECT_CODE, { value: REVALUATION_FEE });
      
      // Admin resolves revaluation (setting marks to 35, which is a Pass)
      await universityBacklog.connect(admin).resolveRevaluation(0, 35);
      
      const res = await universityBacklog.results(student.address, SUBJECT_CODE);
      expect(res.marks).to.equal(35n);
      expect(res.status).to.equal(4n); // REFUNDED
      
      const penalty = await universityBacklog.examinerPenalties(examiner.address);
      expect(penalty).to.equal(PENALTY_AMOUNT);
    });

    it("Should trigger refund and penalty on marks increase > 2", async function () {
       // Old marks 40 (Pass), new marks 45 (Pass)
       await universityBacklog.connect(admin).publishResult(student.address, "CS102", 40, dataHash, examiner.address);
       await universityBacklog.connect(student).applyForRevaluation("CS102", { value: REVALUATION_FEE });
       
       await universityBacklog.connect(admin).resolveRevaluation(0, 45); // Request ID 0
       
       const res = await universityBacklog.results(student.address, "CS102");
       expect(res.status).to.equal(4n); // REFUNDED
       const penalty = await universityBacklog.examinerPenalties(examiner.address);
       expect(penalty).to.equal(PENALTY_AMOUNT);
    });

    it("Should NOT trigger refund if marks increase <= 2", async function () {
       await universityBacklog.connect(admin).publishResult(student.address, "CS103", 40, dataHash, examiner.address);
       await universityBacklog.connect(student).applyForRevaluation("CS103", { value: REVALUATION_FEE });
       
       await universityBacklog.connect(admin).resolveRevaluation(0, 41); // Increase of 1
       
       const res = await universityBacklog.results(student.address, "CS103");
       expect(res.status).to.equal(3n); // COMPLETED (No refund)
    });

    it("Should allow examiner to resolve revaluation", async function () {
       await universityBacklog.connect(student).applyForRevaluation(SUBJECT_CODE, { value: REVALUATION_FEE });
       
       // Examiner resolves revaluation (RequestId index 0)
       await universityBacklog.connect(examiner).resolveRevaluation(0, 35);
       
       const res = await universityBacklog.results(student.address, SUBJECT_CODE);
       expect(res.marks).to.equal(35n);
       expect(res.status).to.equal(4n); // REFUNDED
    });
    
    it("Should NOT allow unauthorized accounts to resolve", async function () {
       await universityBacklog.connect(student).applyForRevaluation(SUBJECT_CODE, { value: REVALUATION_FEE });
       
       await expect(
         universityBacklog.connect(student).resolveRevaluation(0, 35)
       ).to.be.revertedWith("Caller is not an admin or examiner");
    });
  });
});
