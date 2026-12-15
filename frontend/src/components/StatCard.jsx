function StatCard({
  title,
  value,
  icon: Icon,
  color,
  bgColor,
  description,
}) {
  return (
    <div className="bg-white border border-[#EEEAF5]
                    rounded-2xl p-5
                    hover:shadow-md hover:-translate-y-1
                    transition-all duration-300">

      {/* Icon */}
      <div
        className="w-12 h-12 rounded-xl flex
                   items-center justify-center mb-5"
        style={{
          backgroundColor: bgColor,
          color: color,
        }}
      >
        <Icon size={23} strokeWidth={1.8} />
      </div>

      {/* Card Title */}
      <p className="text-sm font-medium text-[#77738B]">
        {title}
      </p>

      {/* Statistics Value */}
      <h2 className="text-3xl font-bold text-[#242238] mt-2">
        {value}
      </h2>

      {/* Description */}
      <p className="text-xs text-[#8B879D] mt-3">
        {description}
      </p>

    </div>
  );
}

export default StatCard;