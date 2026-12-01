import {useQuery} from "@tanstack/react-query";
import {client} from "@/lib/rpc";
import { TaskStatus } from "../types";

interface useGetTaskssProps {
    workspaceId:string;
    projectId?: string | null;
    assigneId?: string | null;
    status?: TaskStatus | null;
    duedate?: string | null;
}

export const useGetTasks = ({ workspaceId, projectId, assigneId, status, duedate }: useGetTaskssProps) => {
    const dateParts = duedate?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    let dueDateStart: string | undefined;
    let dueDateEnd: string | undefined;

    if (dateParts) {
        const year = Number(dateParts[1]);
        const month = Number(dateParts[2]);
        const day = Number(dateParts[3]);
        const selectedDate = new Date(year, month - 1, day);

        if (
            selectedDate.getFullYear() === year
            && selectedDate.getMonth() === month - 1
            && selectedDate.getDate() === day
        ) {
            dueDateStart = selectedDate.toISOString();
            dueDateEnd = new Date(year, month - 1, day + 1).toISOString();
        }
    }

    return useQuery({
        queryKey: ["tasks", workspaceId, projectId, assigneId, status, duedate],
        queryFn: async () => {
            const response = await client.api.tasks.$get({
                query: {
                    workspaceId,
                    projectId: projectId ?? undefined,
                    assigneId: assigneId ?? undefined,
                    status: status ?? undefined,
                    dueDateStart,
                    dueDateEnd,
                }
            });

            if (!response.ok) {
                throw new Error(await response.text());
            }

            const {data} = await response.json();
            return data;
        },
    });
}