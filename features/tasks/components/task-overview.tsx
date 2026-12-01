import {PopulatedTask} from "../types";
import { Button } from "@/components/ui/button";
import { PencilIcon } from "lucide-react";

import DottedSeprator from "@/components/dotted-seprator";
import { OverViewProperty } from "./overview-property";

import { MemberAvtar } from "@/features/members/components/member-avtar";

import { TaskDate } from "./due-date";
import { Badge } from "@/components/ui/badge";
import { snakeCaseToTitleCase } from "@/lib/utils";

import { useEditTaskModal } from "../hooks/use-edit-task-modal";

interface TaskOverviewProps{
    task:PopulatedTask,
}

export const TaskOverview = ({task}:TaskOverviewProps)=>{

    const {open} = useEditTaskModal();
    return(
        <div className="flex flex-col gap-y-4 col-span-1 rounded-lg bg-gradient-to-l from-white via-[#e7f3ff] to-[#f7faff] border-2 border-[#1234]">

            <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">Overview</p>

                    <Button onClick={()=>open(task.$id)} size={"sm"} variant={"secondary"}>
                        <PencilIcon className="size-4 mr-2"/>Edit
                    </Button>
                </div> 
                <DottedSeprator className="my-4"/>
                <div className="flex flex-col gap-y-4">
                    <OverViewProperty label="Assignee">
                      
                        {task.assignee && (
                            <MemberAvtar name={task.assignee.name} className="size-6"/>
                            
                        )}

                        { task.assignee && (
                            <p className="text-sm font-medium">
                                {task.assignee.name}
                            </p>
                        )}       



                    </OverViewProperty>

                    <OverViewProperty label="Due Date">
                        <TaskDate value={task.dueDate} className="text-sm font-medium"/>
                    </OverViewProperty>

                    <OverViewProperty label="Status">
                        <Badge variant={task.status}>
                            {snakeCaseToTitleCase(task.status)}
                        </Badge>
                    </OverViewProperty>
                </div>
            </div>

        </div>
    )

}