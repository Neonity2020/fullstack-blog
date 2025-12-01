export default function ArticleLoading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        {/* Breadcrumb Skeleton */}
        <div className="flex items-center space-x-2 text-sm text-gray-500 mb-8">
          <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
          <span>/</span>
          <div className="h-4 bg-gray-200 rounded w-12 animate-pulse"></div>
          <span>/</span>
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>

        {/* Title Skeleton */}
        <div className="h-12 bg-gray-200 rounded-lg mb-6 animate-pulse"></div>
        <div className="h-12 bg-gray-200 rounded-lg mb-8 animate-pulse"></div>

        {/* Excerpt Skeleton */}
        <div className="h-6 bg-gray-200 rounded-lg mb-4 animate-pulse"></div>
        <div className="h-6 bg-gray-200 rounded-lg mb-8 animate-pulse"></div>

        {/* Author Info Skeleton */}
        <div className="flex items-center justify-between py-6 border-y border-gray-200 mb-8">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="space-y-2">
              <div className="h-5 bg-gray-200 rounded w-24 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-8 bg-gray-200 rounded-full w-20 animate-pulse"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
          </div>
        </div>

        {/* Tags Skeleton */}
        <div className="flex flex-wrap gap-2 mb-8">
          <div className="h-6 bg-gray-200 rounded-full w-16 animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded-full w-20 animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded-full w-12 animate-pulse"></div>
        </div>

        {/* Cover Image Skeleton */}
        <div className="aspect-video bg-gray-200 rounded-lg mb-12 animate-pulse"></div>

        {/* Content Skeleton */}
        <div className="space-y-4 mb-16">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
        </div>

        {/* Author Bio Skeleton */}
        <div className="bg-gray-50 rounded-lg p-8 mb-16">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="flex-1 space-y-3">
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
              <div className="h-5 bg-gray-200 rounded w-24 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Comments Skeleton */}
        <div className="border-t border-gray-200">
          <div className="py-12">
            <div className="flex items-center justify-between mb-8">
              <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
            </div>
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
              <div className="h-24 bg-gray-200 rounded-lg mb-4 animate-pulse"></div>
              <div className="flex justify-end">
                <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}