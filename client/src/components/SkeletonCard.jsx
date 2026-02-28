const SkeletonCard = () => (
    <div className="rounded-2xl overflow-hidden">
        <div className="aspect-[2/3] skeleton" />
        <div className="p-3 bg-dark-800 space-y-2">
            <div className="h-4 skeleton rounded w-3/4" />
            <div className="h-3 skeleton rounded w-1/3" />
        </div>
    </div>
);

export const SkeletonGrid = ({ count = 10 }) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
);

export const SkeletonRow = ({ count = 5 }) => (
    <div className="flex gap-4 overflow-hidden pb-6">
        {Array.from({ length: count }).map((_, i) => (
            <div key={i} className="flex-none w-[160px] md:w-[220px]">
                <SkeletonCard />
            </div>
        ))}
    </div>
);

export default SkeletonCard;
