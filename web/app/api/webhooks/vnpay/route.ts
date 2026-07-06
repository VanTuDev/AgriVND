import { NextRequest, NextResponse } from "next/server";

// VNPAY IPN callback (Section 10 Readme). Phase 2 TODO: verify secure hash,
// look up Order by vnpayTxnRef, update status to PAID, and return the
// {RspCode, Message} shape VNPAY expects.
export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams);
  console.log("[vnpay-ipn] received", params);

  return NextResponse.json({ RspCode: "99", Message: "Not implemented yet" });
}
