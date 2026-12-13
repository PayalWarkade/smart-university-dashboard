import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex items-center justify-center p-6">

      <div className="bg-white border border-[#EEEAF5] rounded-3xl p-10 max-w-md w-full text-center shadow-sm">

        <div className="w-24 h-24 bg-[#EDE7FA] rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldAlert size={45} className="text-[#7C5CC4]" />
        </div>

        <p className="text-[#7C5CC4] font-semibold tracking-widest">
          ERROR 403
        </p>

        <h1 className="text-3xl font-bold text-[#242238] mt-3">
          Access Denied
        </h1>

        <p className="text-[#8B879D] text-sm mt-4 leading-relaxed">
          You do not have permission to access this page.
          Please contact your administrator if you believe
          this is an error.
        </p>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 bg-[#7C5CC4] text-white rounded-xl py-3 mt-8 hover:bg-[#6949B0] transition"
        >
          <Home size={18} />
          Back to Dashboard
        </Link>

        <button
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-2 w-full mt-4 text-[#8B879D] hover:text-[#7C5CC4] cursor-pointer"
        >
          <ArrowLeft size={18} />
          Go Back
        </button>

      </div>

    </div>
  );
}

export default Unauthorized;