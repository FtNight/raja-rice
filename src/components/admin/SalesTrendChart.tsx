"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRupiah } from "@/lib/utils";

export interface TrendPoint {
  label: string;
  revenue: number;
  orders: number;
}

export function SalesTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="forestRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1B4332" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#1B4332" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E6DEC9" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#6B7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) =>
              v >= 1000000
                ? `${(v / 1000000).toFixed(1)}jt`
                : v >= 1000
                  ? `${Math.round(v / 1000)}rb`
                  : String(v)
            }
            tick={{ fill: "#6B7280", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E6DEC9",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(value: number, name: string) => {
              if (name === "revenue") return [formatRupiah(value), "Pendapatan"];
              return [`${value} pesanan`, "Jumlah Pesanan"];
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#1B4332"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#forestRevenue)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
