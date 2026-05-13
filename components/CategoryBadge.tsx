import { CATEGORY_COLORS } from "@/lib/categories";
import type { Category } from "@/lib/types";

export function CategoryBadge({ category }: { category: Category }) {
  const style = CATEGORY_COLORS[category];
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${style.bg} ${style.text}`}
    >
      {category}
    </span>
  );
}
