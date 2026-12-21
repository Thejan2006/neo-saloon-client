import { setServiceStatus } from "@/app/controllers/services/updateService";
import { ServiceManagementError } from "@/app/controllers/services/serviceManagement";
import { getUser } from "@/utils/authentication";
import { canManageServiceResource } from "@/utils/serviceAuthorization";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "services:edit")) {
    return NextResponse.json(
      { message: "You do not have permission to change service status" },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON" }, { status: 400 });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ message: "Request body must be a JSON object" }, { status: 400 });
  }

  try {
    const service = await setServiceStatus({ id, ...body });
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message ?? "Invalid status" },
        { status: 400 },
      );
    }
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.code === "NOT_FOUND" ? 404 : 400 },
      );
    }
    console.error("Error changing service status:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
