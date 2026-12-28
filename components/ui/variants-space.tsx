import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const spaceVariants = cva("flex flex-col", {
  variants: {
    size: {
      none: "gap-0",
      xs: "gap-1.5",
      sm: "gap-3",
      md: "gap-5",
      lg: "gap-8",
      xl: "gap-12",
    },
    padding: {
      none: "p-0",
      xs: "p-2",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
      xl: "p-12",
    },
    direction: {
      vertical: "flex-col",
      horizontal: "flex-row flex-wrap items-center",
    },
  },
  defaultVariants: {
    size: "md",
    padding: "none",
    direction: "vertical",
  },
})

function VariantsSpace({
  className,
  size,
  padding,
  direction,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof spaceVariants>) {
  return (
    <div
      data-slot="variants-space"
      className={cn(spaceVariants({ size, padding, direction }), className)}
      {...props}
    />
  )
}

export { VariantsSpace, spaceVariants }
