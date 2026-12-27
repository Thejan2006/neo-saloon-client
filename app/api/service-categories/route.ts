import {
  createServiceCategory,
  listServiceCategories,
} from "@/app/controllers/services/serviceCategories";
import { ServiceManagementError } from "@/app/controllers/services/serviceManagement";
import { getUser } from "@/utils/authentication";
import { canManageServiceResource } from "@/utils/serviceAuthorization";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  try {
    const includeInactive = canManageServiceResource(
      user,
      "service-categories:read",
    );
    const result = await listServiceCategories(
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
    console.error("Error retrieving service categories:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!canManageServiceResource(user, "service-categories:add")) {
    return NextResponse.json(
      { message: "You do not have permission to add service categories" },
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
    const category = await createServiceCategory(body);
    return NextResponse.json({ category }, { status: 201 });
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
        { status: error.code === "CONFLICT" ? 409 : 400 },
      );
    }
    console.error("Error creating service category:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
