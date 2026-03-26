/* eslint-disable */
import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dbPath = path.join(process.cwd(), "src/data/db.json");

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const address = searchParams.get("address");
    if (!address) return NextResponse.json({ balance: "0.000" });

    const data = await fs.readFile(dbPath, "utf-8");
    const db = JSON.parse(data);
    
    if (!db.balances) {
      db.balances = {
        "0x70997970C51812dc3A010C7d01b50e0d17dc79C8": 10.0,
        "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266": 50.0,
        "ESCROW": 0.0
      };
      await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
    }

    const bal = db.balances[address] !== undefined ? db.balances[address] : 0.0;
    return NextResponse.json({ balance: bal.toFixed(3) });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
