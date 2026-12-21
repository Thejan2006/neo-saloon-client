import test from "node:test";
import assert from "node:assert/strict";
import { ServiceCreationSchema } from "../types/dto/ServiceCreation";
import { ServiceUpdateSchema } from "../app/controllers/services/updateService";
import { ServiceStatusSchema } from "../types/dto/ServiceStatus";
import {
  ServiceCategoryCreationSchema,
  ServiceCategoryUpdateSchema,
} from "../types/dto/ServiceCategory";
import { canManageServiceResource } from "../utils/serviceAuthorization";

const categoryId = "11111111-1111-4111-8111-111111111111";
const staffId = "22222222-2222-4222-8222-222222222222";

test("service creation accepts valid category and staff references", () => {
  const parsed = ServiceCreationSchema.parse({
    name: "Haircut",
    description: "Professional haircut",
    durationMinutes: 45,
    price: 25,
    categoryId,
    staffIds: [staffId],
  });

  assert.equal(parsed.categoryId, categoryId);
  assert.deepEqual(parsed.staffIds, [staffId]);
});

test("service creation rejects negative prices and invalid durations", () => {
  assert.throws(() =>
    ServiceCreationSchema.parse({
      name: "Haircut",
      description: "Professional haircut",
      durationMinutes: 0,
      price: -1,
      categoryId,
    }),
  );
});

test("service update requires at least one field and rejects invalid status", () => {
  assert.throws(() =>
    ServiceUpdateSchema.parse({
      id: categoryId,
    }),
  );
  assert.throws(() =>
    ServiceStatusSchema.parse({
      id: categoryId,
      status: "DELETED",
    }),
  );
});

test("category schemas validate names and updates", () => {
  assert.equal(
    ServiceCategoryCreationSchema.parse({ name: "Hair" }).name,
    "Hair",
  );
  assert.equal(
    ServiceCategoryUpdateSchema.parse({ isActive: false }).isActive,
    false,
  );
  assert.throws(() =>
    ServiceCategoryCreationSchema.parse({ name: "" }),
  );
});

test("service authorization allows admins and privileges but rejects others", () => {
  const baseUser = {
    id: categoryId,
    email: "staff@example.com",
    firstname: "Staff",
    lastname: "Member",
    role: "STAFF",
    privileges: [],
  };

  assert.equal(
    canManageServiceResource(
      { ...baseUser, role: "ADMIN" },
      "services:add",
    ),
    true,
  );
  assert.equal(
    canManageServiceResource(
      { ...baseUser, privileges: ["services:add"] },
      "services:add",
    ),
    true,
  );
  assert.equal(
    canManageServiceResource(baseUser, "services:add"),
    false,
  );
});
