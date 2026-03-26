/* eslint-disable */
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dbPath = path.join(process.cwd(), "src/data/db.json");

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { requestId, newMarks } = body;
    
    const data = await fs.readFile(dbPath, "utf-8");
    const db = JSON.parse(data);

    // Find the request
    const requestIndex = db.requests.findIndex((r: any) => r.id === requestId);
    if (requestIndex === -1) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const request = db.requests[requestIndex];
    const oldMarks = request.currentMarks;
    
    // Core Logic: if more than 2 marks are added than revert money to student
    let status = "COMPLETED"; // means university keeps the money
    if (newMarks > oldMarks + 2) {
      status = "REFUNDED"; // revert money to student
    }

    const feeStr = request.feePaid !== undefined ? request.feePaid : "0.5";
    const fee = parseFloat(feeStr);
    if (!db.balances) {
      db.balances = {
        "0x70997970C51812dc3A010C7d01b50e0d17dc79C8": 10.0,
        "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266": 50.0,
        "ESCROW": 0.0
      };
    }
    
    if (db.balances["ESCROW"] !== undefined) {
        db.balances["ESCROW"] -= fee;
    }
    if (status === "REFUNDED") {
      db.balances[request.student] = (db.balances[request.student] || 0) + fee;
    } else {
      db.balances["0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"] = (db.balances["0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"] || 0) + fee;
    }

    // Update request logic
    db.requests[requestIndex] = {
      ...request,
      status: status,
      newMarks: newMarks,
      resolvedAt: new Date().toISOString()
    };

    // Update student's marks in DB (if we're tracking them there)
    if (!db.marks) db.marks = {};
    if (!db.marks[request.student]) db.marks[request.student] = {};
    db.marks[request.student][request.subjectCode] = newMarks;

    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));

    return NextResponse.json({ success: true, request: db.requests[requestIndex] });
  } catch (error) {
    return NextResponse.json({ error: "Failed to resolve request" }, { status: 500 });
  }
}
