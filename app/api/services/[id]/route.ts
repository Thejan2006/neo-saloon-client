import {
  getServiceById,
  ServiceManagementError,
} from "@/app/controllers/services/serviceManagement";
import { deleteService } from "@/app/controllers/services/deleteService";
import { updateService } from "@/app/controllers/services/updateService";
import { getUser } from "@/utils/authentication";
import { canManageServiceResource } from "@/utils/serviceAuthorization";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  try {
    const includeInactive = canManageServiceResource(user, "services:read");
    const service = await getServiceById(id, includeInactive);
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.code === "NOT_FOUND" ? 404 : 400 },
      );
    }
    console.error("Error retrieving service:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "services:edit")) {
    return NextResponse.json(
      { message: "You do not have permission to edit services" },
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
    const service = await updateService({ id, ...body });
    return NextResponse.json({ service });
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
        { status: error.code === "NOT_FOUND" ? 404 : error.code === "INVALID" ? 400 : 409 },
      );
    }
    console.error("Error updating service:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "services:delete")) {
    return NextResponse.json(
      { message: "You do not have permission to delete services" },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  try {
    const service = await deleteService({ id });
    return NextResponse.json({ service });
  } catch (error) {
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.code === "NOT_FOUND" ? 404 : 400 },
      );
    }
    console.error("Error deleting service:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
