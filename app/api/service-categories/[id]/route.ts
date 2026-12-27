import {
  deleteServiceCategory,
  getServiceCategoryById,
  updateServiceCategory,
} from "@/app/controllers/services/serviceCategories";
import { ServiceManagementError } from "@/app/controllers/services/serviceManagement";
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
    const includeInactive = canManageServiceResource(
      user,
      "service-categories:read",
    );
    const category = await getServiceCategoryById(id, includeInactive);
    return NextResponse.json({ category });
  } catch (error) {
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.code === "NOT_FOUND" ? 404 : 400 },
      );
    }
    console.error("Error retrieving service category:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "service-categories:edit")) {
    return NextResponse.json(
      { message: "You do not have permission to edit service categories" },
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

  try {
    const category = await updateServiceCategory(id, body);
    return NextResponse.json({ category });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message ?? "Invalid category data" },
        { status: 400 },
      );
    }
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        {
          status:
            error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400,
        },
      );
    }
    console.error("Error updating service category:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "service-categories:delete")) {
    return NextResponse.json(
      { message: "You do not have permission to delete service categories" },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  try {
    await deleteServiceCategory(id);
    return NextResponse.json({ message: "Service category deleted" });
  } catch (error) {
    if (error instanceof ServiceManagementError) {
      return NextResponse.json(
        { message: error.message },
        {
          status:
            error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400,
        },
      );
    }
    console.error("Error deleting service category:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
