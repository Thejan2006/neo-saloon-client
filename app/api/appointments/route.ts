import {
  AppointmentCreationError,
  createAppointment,
} from "@/app/controllers/appoinmet/createappoinment";
import { getUser } from "@/utils/authentication";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (user.role !== "CUSTOMER") {
    return NextResponse.json({ message: "Client dashboard access required" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON" }, { status: 400 });
  }

  try {
    const appointment = await createAppointment(user.id, body);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    if (error instanceof AppointmentCreationError) {
      const status =
        error.code === "INVALID" ? 400 : error.code === "UNAVAILABLE" ? 404 : 409;
      return NextResponse.json({ message: error.message }, { status });
    }

    console.error("Error creating appointment:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}