/* eslint-disable */
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dbPath = path.join(process.cwd(), "src/data/db.json");

export async function GET() {
  try {
    const data = await fs.readFile(dbPath, "utf-8");
    const db = JSON.parse(data);
    return NextResponse.json({ requests: db.requests, marks: db.marks || {} });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read database" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const data = await fs.readFile(dbPath, "utf-8");
    const db = JSON.parse(data);

    const newRequest = {
      id: Date.now(),
      student: body.student,
      subjectCode: body.subjectCode,
      currentMarks: body.currentMarks,
      feePaid: body.feePaid || "0.5",
      status: "UNDER_REVALUATION",
      timestamp: new Date().toISOString()
    };

    db.requests.push(newRequest);
    
    // Balance tracking logic
    if (!db.balances) {
      db.balances = {
        "0x70997970C51812dc3A010C7d01b50e0d17dc79C8": 10.0,
        "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266": 50.0,
        "ESCROW": 0.0
      };
    }
    const fee = parseFloat(newRequest.feePaid);
    if (db.balances[newRequest.student] !== undefined) {
      db.balances[newRequest.student] -= fee;
    }
    db.balances["ESCROW"] = (db.balances["ESCROW"] || 0) + fee;

    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create request" }, { status: 500 });
  }
}
