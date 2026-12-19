import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { APPLICATION_STATUSES, STATUS_META } from '../constants/application';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.name}</p>
      <p className="mt-0.5 text-slate-600 tabular-nums">
        {item.count} {item.count === 1 ? 'application' : 'applications'}
      </p>
    </div>
  );
};

const StatusChart = ({ statusCounts = {} }) => {
  const data = APPLICATION_STATUSES.map((status) => ({
    name: status,
    shortName: STATUS_META[status].shortLabel,
    count: statusCounts[status] || 0,
    color: STATUS_META[status].chartColor,
  }));

  const maxCount = Math.max(1, ...data.map((d) => d.count));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 20, left: 8, bottom: 4 }}
        >
          <XAxis
            type="number"
            allowDecimals={false}
            domain={[0, Math.max(maxCount, 2)]}
            tick={{ fontSize: 11, fill: '#64748b' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="shortName"
            width={78}
            tick={{ fontSize: 12, fill: '#334155', fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={22}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatusChart;
