import {
  createService,
  ensureSampleServices,
} from "@/app/controllers/services/createService";
import {
  listServices,
  ServiceManagementError,
} from "@/app/controllers/services/serviceManagement";
import { canManageServiceResource } from "@/utils/serviceAuthorization";
import { getUser } from "@/utils/authentication";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  try {
    const includeInactive = canManageServiceResource(user, "services:read");
    if (!includeInactive) {
      await ensureSampleServices();
    }
    const result = await listServices(
      Object.fromEntries(request.nextUrl.searchParams),
      includeInactive,
    );
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message ?? "Invalid query parameters" },
        { status: 400 },
      );
    }
    console.error("Error retrieving services:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "services:add")) {
    return NextResponse.json(
      { message: "You do not have permission to add services" },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON" }, { status: 400 });
  }

  try {
    const service = await createService(body);
    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message ?? "Invalid service data" },
        { status: 400 },
      );
    }
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.code === "INVALID" ? 400 : error.code === "NOT_FOUND" ? 404 : 409 },
      );
    }
    console.error("Error creating service:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
