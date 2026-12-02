import React from "react";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export default async function EditProductAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductEditorForm productId={id} />;
}
