export default function Loading({ text = 'Loading...' }) {
  return (
    <div role="status" className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
      <div className="w-10 h-10 border-4 border-terracotta-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-gray-500 font-medium">{text}</span>
    </div>
  );
}
