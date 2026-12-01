import { FaCaretDown, FaCaretUp } from "react-icons/fa";
import type { LucideIcon } from "lucide-react";
import { Card } from "./ui/card";
import { cn } from "@/lib/utils";

type AnalyticsAccent = "blue" | "purple" | "green" | "orange" | "violet";

interface AnalyticsCardProps {
    title: string;
    value: number;
    variant: "up" | "down";
    increaseValue: number;
    accent: AnalyticsAccent;
    icon: LucideIcon;
    sparkline: string;
}

const accentStyles: Record<AnalyticsAccent, { card: string; icon: string; chart: string }> = {
    blue: {
        card: "border-blue-200/80 bg-gradient-to-br from-blue-50 to-blue-100/70",
        icon: "bg-blue-500",
        chart: "#3b82f6",
    },
    purple: {
        card: "border-purple-200/80 bg-gradient-to-br from-purple-50 to-purple-100/70",
        icon: "bg-purple-500",
        chart: "#a855f7",
    },
    green: {
        card: "border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-emerald-100/70",
        icon: "bg-emerald-500",
        chart: "#10b981",
    },
    orange: {
        card: "border-orange-200/80 bg-gradient-to-br from-orange-50 to-orange-100/70",
        icon: "bg-orange-500",
        chart: "#f97316",
    },
    violet: {
        card: "border-violet-200/80 bg-gradient-to-br from-violet-50 to-violet-100/70",
        icon: "bg-violet-500",
        chart: "#8b5cf6",
    },
};

export const AnalyticsCard = ({
    title,
    value,
    variant,
    increaseValue,
    accent,
    icon: Icon,
    sparkline,
}: AnalyticsCardProps) => {
    const accentStyle = accentStyles[accent];
    const increaseValueColor = variant === "up" ? "text-emerald-500" : "text-rose-500";
    const TrendIcon = variant === "up" ? FaCaretUp : FaCaretDown;

    return (
        <Card className={cn("min-w-0 overflow-hidden rounded-2xl shadow-sm", accentStyle.card)}>
            <div className="flex min-h-[138px] flex-col justify-between p-4">
                <div className="flex items-center gap-3">
                    <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full text-white", accentStyle.icon)}>
                        <Icon className="size-4" strokeWidth={2.5} />
                    </span>
                    <span className="truncate text-sm font-semibold text-slate-800">{title}</span>
                </div>

                <div className="flex items-end justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-semibold leading-none text-slate-900">{value}</span>
                        <span className={cn("flex items-center gap-0.5 text-sm font-semibold", increaseValueColor)}>
                            <TrendIcon className="size-3" />
                            {increaseValue}
                        </span>
                    </div>
                    <svg
                        aria-hidden="true"
                        className="h-10 w-28 shrink-0"
                        viewBox="0 0 120 40"
                        fill="none"
                    >
                        <path
                            d={sparkline}
                            stroke={accentStyle.chart}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                        />
                    </svg>
                </div>
            </div>
        </Card>
    );
};
