import {
  ensureSampleServices,
  getActiveServices,
} from "@/app/controllers/services/createService";
import { getUser } from "@/utils/authentication";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "CUSTOMER") {
    return NextResponse.json({ message: "Client dashboard access required" }, { status: 403 });
  }

  try {
    await ensureSampleServices();
    const services = await getActiveServices();
    return NextResponse.json({ services });
  } catch (error) {
    console.error("Error retrieving services:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
