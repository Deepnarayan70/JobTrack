const StatCard = ({ title, value, icon: Icon, iconBg, subtitle, onClick, active = false }) => {
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full rounded-xl border bg-white p-5 text-left shadow-sm transition-all ${
        active
          ? 'border-blue-500 ring-2 ring-blue-100'
          : 'border-slate-200/80 hover:border-slate-300'
      } ${onClick ? 'cursor-pointer hover:shadow' : ''}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {subtitle ? <p className="mt-1 text-xs text-slate-500">{subtitle}</p> : null}
        </div>
        {Icon ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              iconBg || 'bg-blue-50 text-blue-600'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
    </Wrapper>
  );
};

export default StatCard;
