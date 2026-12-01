import { PopulatedTask } from "../types";
import { TaskActions } from "./task-actions";
import { MoreHorizontal } from "lucide-react";
import {DottedSeprator} from "@/components/dotted-seprator";

import { MemberAvtar } from "@/features/members/components/member-avtar";
import { ProjectAvtar } from "@/features/projects/components/project-avtar";

import { TaskDate } from "./due-date";

interface KanbanCardProps{
    task:PopulatedTask
};


export const KanbanCard = ({task}:KanbanCardProps)=>{

    return(
        <div className="bg-white  p-2.5 mb-1.5 rounded shadow-sm space-y-3 border border-green-950 ">

            <div className="flex  items-center justify-center gap-x-2">

                <p className="text-sm line-clamp-2 " >{task.name}</p>
                <TaskActions id={task.$id} projectId={task.projectId}>
                    <MoreHorizontal className="size-[18px] stroke-1 shrink-0 text-neutral-700 hover:opacity-75 transition" />
                </TaskActions>
            </div>
            <DottedSeprator />
            <div className="flex items-center gap-x-1.5">
                <MemberAvtar 
                name={task.assignee.name}
                fallbackClassName="text-[10px]"
                />
                <div>
                    <TaskDate value = {task.dueDate} className="text-xs" />
                </div>

            </div>
            <div className="flex items-center gap-x-1.5">
                <ProjectAvtar
                    name={task.project.name}
                    image={task.project.imageUrl}
                    className="size-6 shrink-0"
                />
                <span className="min-w-0 break-words text-xs font-medium">{task.project.name}</span>
            </div>


        </div>
    )
}