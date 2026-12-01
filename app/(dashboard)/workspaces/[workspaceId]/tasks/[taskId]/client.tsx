"use client";

import type { ComponentProps } from "react";
import { useTaskId } from "@/features/tasks/hooks/use-task-id";
import { useGetTask } from "@/features/tasks/api/use-get-task";
import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";
import TaskBreadCrumbs  from "@/features/tasks/components/task-breadcrumbs";
import DottedSeprator from "@/components/dotted-seprator";

import { TaskOverview } from "@/features/tasks/components/task-overview";
import { TaskDescription } from "@/features/tasks/components/task-description";
export const TaskIdClient = ()=>{
    const taskId=  useTaskId();
    const {data , isLoading} = useGetTask({taskId});

    if(isLoading){
        return <PageLoader/>
    }
    if(!data){
        return <PageError/>
    } 

    return (

        <div className="flex flex-col ">
            <TaskBreadCrumbs project={data.project} task={data}/>
            <DottedSeprator className="my-6"/>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <TaskOverview task={data as unknown as ComponentProps<typeof TaskOverview>["task"]}/>
                <TaskDescription task={data}/>
                
            </div>
        </div>
    )
} 