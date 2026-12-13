import { SearchX, Home } from "lucide-react";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">

      <div className="bg-white border border-[#EEEAF5] rounded-3xl p-10 max-w-md w-full text-center shadow-sm">

        <div className="w-24 h-24 bg-[#EDE7FA] rounded-full flex items-center justify-center mx-auto mb-6">
          <SearchX size={45} className="text-[#7C5CC4]" />
        </div>

        <h1 className="text-7xl font-bold text-[#7C5CC4]">
          404
        </h1>

        <h2 className="text-2xl font-bold text-[#242238] mt-4">
          Page Not Found
        </h2>

        <p className="text-[#8B879D] text-sm mt-4 leading-relaxed">
          The page you are looking for does not exist
          or may have been moved.
        </p>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 bg-[#7C5CC4] text-white rounded-xl py-3 mt-8 hover:bg-[#6949B0] transition"
        >
          <Home size={18} />
          Back to Dashboard
        </Link>

      </div>

    </div>
  );
}

export default NotFound;