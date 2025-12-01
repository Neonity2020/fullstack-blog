export default function ArticlesLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Skeleton */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="h-10 bg-gray-200 rounded-lg w-32 mx-auto mb-4 animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded-lg w-96 mx-auto animate-pulse"></div>
          </div>
        </div>
      </div>

      {/* Articles Grid Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="space-y-4">
              {/* Image Skeleton */}
              <div className="aspect-video bg-gray-200 rounded-lg animate-pulse"></div>

              {/* Content Skeleton */}
              <div className="space-y-3">
                {/* Author Info Skeleton */}
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                  <div className="flex-1 space-y-1">
                    <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
                  </div>
                </div>

                {/* Title Skeleton */}
                <div className="h-6 bg-gray-200 rounded-lg w-full animate-pulse"></div>
                <div className="h-6 bg-gray-200 rounded-lg w-4/5 animate-pulse"></div>

                {/* Excerpt Skeleton */}
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 animate-pulse"></div>
                </div>

                {/* Tags Skeleton */}
                <div className="flex flex-wrap gap-2">
                  <div className="h-5 bg-gray-200 rounded-full w-12 animate-pulse"></div>
                  <div className="h-5 bg-gray-200 rounded-full w-16 animate-pulse"></div>
                </div>

                {/* Stats Skeleton */}
                <div className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-8 animate-pulse"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}