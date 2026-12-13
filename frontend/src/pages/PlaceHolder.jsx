import { Construction } from "lucide-react";

function Placeholder({ title }) {
  return (
    <div className="space-y-6">

      <h1 className="text-3xl font-bold text-[#242238]">
        {title}
      </h1>

      <div className="bg-white rounded-2xl
                      border border-[#EEEAF5]
                      min-h-[400px] flex flex-col
                      items-center justify-center">

        <div className="w-16 h-16 bg-[#EDE7FA]
                        rounded-2xl flex items-center
                        justify-center mb-5">

          <Construction size={30} color="#7C5CC4" />

        </div>

        <h2 className="text-xl font-semibold text-[#242238]">
          Coming Soon
        </h2>

        <p className="text-sm text-[#8B879D] mt-2">
          This module is currently under development.
        </p>

      </div>
    </div>
  );
}

export default Placeholder;