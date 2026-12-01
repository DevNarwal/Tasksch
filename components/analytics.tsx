import { Check, CircleAlert, Clock3, UsersRound } from "lucide-react";
import type { ProjectAnalyticsResponseType } from "@/features/projects/api/use-get-project-analytics";
import { AnalyticsCard } from "./analytics-card";

export const Analytics = ({ data }: ProjectAnalyticsResponseType) => {
    const cards = [
        {
            title: "Total tasks",
            value: data.taskCount,
            difference: data.taskDifference,
            accent: "blue" as const,
            icon: Check,
            sparkline: "M4 35 L22 30 L38 31 L54 19 L69 22 L85 13 L100 18 L116 5",
        },
        {
            title: "Assigned tasks",
            value: data.assignedTaskCount,
            difference: data.assignedTaskDifference,
            accent: "purple" as const,
            icon: UsersRound,
            sparkline: "M4 35 L40 35 L52 35 L68 20 L82 14 L96 18 L116 4",
        },
        {
            title: "Completed tasks",
            value: data.completeTaskCount,
            difference: data.completeTaskDiffernce,
            accent: "green" as const,
            icon: Check,
            sparkline: "M4 35 L42 35 L54 22 L66 15 L82 19 L98 9 L116 4",
        },
        {
            title: "Incomplete tasks",
            value: data.incompleteTaskCount,
            difference: data.incompleteTaskDiffernce,
            accent: "orange" as const,
            icon: CircleAlert,
            sparkline: "M4 35 L40 35 L52 35 L70 21 L84 24 L99 9 L116 4",
        },
        {
            title: "Overdue tasks",
            value: data.overDueTaskCount,
            difference: data.overDueTaskDiffernce,
            accent: "violet" as const,
            icon: Clock3,
            sparkline: "M4 35 L42 35 L55 28 L70 17 L84 21 L100 12 L116 4",
        },
    ];

    return (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {cards.map((card) => (
                <AnalyticsCard
                    key={card.title}
                    title={card.title}
                    value={card.value}
                    variant={card.difference > 0 ? "up" : "down"}
                    increaseValue={card.difference}
                    accent={card.accent}
                    icon={card.icon}
                    sparkline={card.sparkline}
                />
            ))}
        </div>
    );
};
