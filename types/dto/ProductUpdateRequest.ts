import { ProductFieldsSchema } from "@/types/dto/ProductCreationRequest";
import { z } from "zod";

const ProductUpdateRequestSchema = ProductFieldsSchema.partial().refine(
  (product) => Object.keys(product).length > 0,
  "At least one product field must be provided",
);

export default ProductUpdateRequestSchema;

export type ProductUpdateRequest = z.infer<typeof ProductUpdateRequestSchema>;
