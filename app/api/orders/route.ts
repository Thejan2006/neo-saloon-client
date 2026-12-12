import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/utils/authentication";
import { OrderCreationRequestSchema } from "@/types/dto/OrderCreationRequest";

const orderInclude = {
  placedByUser: {
    select: {
      id: true,
      firstname: true,
      lastname: true,
      email: true,
    },
  },
  items: {
    select: {
      id: true,
      productId: true,
      productName: true,
      quantity: true,
      unitPrice: true,
      totalPrice: true,
      product: {
        select: {
          sku: true,
        },
      },
    },
  },
} as const;

class OrderConflictError extends Error {}

export async function GET(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  const pageNumber = Number(request.nextUrl.searchParams.get("pageNumber") ?? "1");
  const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "25");
  if (
    !Number.isSafeInteger(pageNumber) ||
    pageNumber < 1 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1 ||
    pageSize > 100 ||
    !Number.isSafeInteger((pageNumber - 1) * pageSize)
  ) {
    return NextResponse.json(
      { message: "pageNumber must be positive and pageSize must be between 1 and 100" },
      { status: 400 },
    );
  }

  const canViewAllOrders =
    user.role === "ADMIN" || user.privileges.includes("orders:read");
  const where = canViewAllOrders ? {} : { placedByUserId: user.id };

  try {
    const [totalCount, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: orderInclude,
        orderBy: [{ date: "desc" }, { id: "desc" }],
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        pageNumber,
        pageSize,
        totalCount,
        totalPages: Math.ceil(totalCount / pageSize),
      },
    });
  } catch (error) {
    console.error("Error retrieving orders:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getUser(request);
  if (!user) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Request body must be valid JSON" }, { status: 400 });
  }

  const parsedBody = OrderCreationRequestSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { message: parsedBody.error.issues[0]?.message ?? "Invalid order data" },
      { status: 400 },
    );
  }

  try {
    const order = await prisma.$transaction(async (transaction) => {
      const { items } = parsedBody.data;
      const products = await transaction.product.findMany({
        where: {
          id: { in: items.map((item) => item.productId) },
          status: "ACTIVE",
        },
        select: {
          id: true,
          name: true,
          price: true,
        },
      });

      if (products.length !== items.length) {
        throw new OrderConflictError("One or more products are unavailable");
      }

      const productsById = new Map(products.map((product) => [product.id, product]));
      const orderItems = [];

      for (const item of items) {
        const product = productsById.get(item.productId);
        if (!product) {
          throw new OrderConflictError("One or more products are unavailable");
        }

        const stockUpdate = await transaction.product.updateMany({
          where: {
            id: item.productId,
            status: "ACTIVE",
            stock: { gte: item.quantity },
          },
          data: { stock: { decrement: item.quantity } },
        });

        if (stockUpdate.count !== 1) {
          throw new OrderConflictError("Insufficient stock for one or more products");
        }

        orderItems.push({
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          totalPrice: product.price.mul(item.quantity),
        });
      }

      return transaction.order.create({
        data: {
          placedByUserId: user.id,
          items: { create: orderItems },
        },
        include: orderInclude,
      });
    });

    return NextResponse.json(
      { message: "Order created successfully", order },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OrderConflictError) {
      return NextResponse.json({ message: error.message }, { status: 409 });
    }

    console.error("Error creating order:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
