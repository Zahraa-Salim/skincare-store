export function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Image placeholder */}
      <div className="relative aspect-[5/6] bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded-lg overflow-hidden mb-4">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-shimmer" />
      </div>

      {/* Content placeholders */}
      <div className="space-y-3">
        {/* Title */}
        <div className="h-5 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-shimmer" />
        </div>

        {/* Price */}
        <div className="flex gap-2">
          <div className="h-5 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-shimmer" />
          </div>
          <div className="h-5 w-20 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded line-through">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-shimmer" />
          </div>
        </div>

        {/* Rating */}
        <div className="h-4 w-32 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 rounded">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
