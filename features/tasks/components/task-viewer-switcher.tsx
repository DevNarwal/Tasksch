"use client";
import { Tabs , TabsList , TabsTrigger, TabsContent} from "@/components/ui/tabs";
import { CalendarDays, Columns3, Loader, PlusIcon, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import DottedSeprator from "@/components/dotted-seprator";
import { useCreateTaskModal } from "../hooks/use-create-task-modal";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { useGetTasks } from "../api/use-get-tasks";
import { DataFilter } from "./data-filter";
import { useTaskFilter } from "../hooks/use-task-filters";
import { useBulkUpdateTask } from "../api/use-bulk-update-task";
import { useQueryState } from "nuqs";

import { DataTable } from "./data-table";
import { DataKanban } from "./data-kanban";
import { columns } from "./columns";
import { DataCalendar } from "./data-calendar";

import { useCallback } from "react";
import { TaskStatus , } from "../types";

import { useProjectId } from "@/features/projects/hooks/use-project-id";

interface TaskViewSwitcherProps{
    hideProjectFilter?:boolean;
}

const TaskViewSwitcher = ({hideProjectFilter}:TaskViewSwitcherProps)=>{

    const [{status  , assigneId , projectId , duedate}]= useTaskFilter();
    const [view ,  seeView ]  =useQueryState("task-view" , {defaultValue:"table"});

    const workspaceId = useWorkspaceId();
    const paramProjectid = useProjectId();
    const {open} = useCreateTaskModal();

    const {mutate:bulkUpdate }= useBulkUpdateTask();

    const {data:tasks, isLoading:isLoadingTasks}= useGetTasks({workspaceId , projectId:paramProjectid || projectId  ,assigneId ,status, duedate });

    const onKanbanChange = useCallback((
        tasks:{$id:string , status:TaskStatus , position:number}[]
    )=>{
        bulkUpdate({
            json:{tasks},
        });
    }
    ,[bulkUpdate]);

    return (

        <Tabs className="flex-1 w-full overflow-hidden rounded-2xl border border-[#d9d5f2] bg-gradient-to-br from-white/95 via-indigo-50/85 to-violet-50/80 shadow-sm">
            
            <div className="flex h-full flex-col overflow-auto p-4 lg:p-6">
                <div className="flex flex-col gap-y-2 lg:flex-row justify-between items-center">

                    <TabsList className="h-auto w-full gap-1 rounded-xl border border-[#e1ddf3] bg-white/80 p-1 lg:w-auto">
                        <TabsTrigger className="h-9 w-full gap-2 rounded-lg text-[#686f97] data-[state=active]:bg-[#493793] data-[state=active]:text-white data-[state=active]:shadow-sm lg:w-auto" value="table">
                            <Table2 className="size-4"/>
                            Table
                        </TabsTrigger>
                        <TabsTrigger className="h-9 w-full gap-2 rounded-lg text-[#686f97] data-[state=active]:bg-[#493793] data-[state=active]:text-white data-[state=active]:shadow-sm lg:w-auto" value="kanban">
                            <Columns3 className="size-4"/>
                            Kanban
                        </TabsTrigger>
                        <TabsTrigger className="h-9 w-full gap-2 rounded-lg text-[#686f97] data-[state=active]:bg-[#493793] data-[state=active]:text-white data-[state=active]:shadow-sm lg:w-auto" value="calender">
                            <CalendarDays className="size-4"/>
                            Calendar
                        </TabsTrigger>
                    </TabsList>
                    <Button onClick={open} size="sm" className="w-full rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90 lg:w-auto">
                        <PlusIcon className="size-4 mr-2" />
                        New
                    </Button>
                </div>
                <DottedSeprator className="my-4"/>
                    <DataFilter hideProjectFilter={hideProjectFilter}/>
                <DottedSeprator className="my-4"/>
                {isLoadingTasks?
                <div className="w-full border rounded-lg h-[200px] flex flex-col items-center justify-center">
                    <Loader className="size-5 animate-spin text-muted-foreground"/>
                </div>:
                <>
                    <TabsContent value="table" className="mt-0">
                       <DataTable columns={columns} data= {tasks?.documents ?? []} />
                    </TabsContent>

                    <TabsContent value="kanban" className="mt-0">
                        {/* this is warning fix only  */}
                        <DataKanban onChange={onKanbanChange} data={(tasks?.documents ?? []) as unknown as Parameters<typeof DataKanban>[0]["data"]} />
                    </TabsContent>
                    <TabsContent value="calender" className="mt-0 h-full pb-4">
                        <DataCalendar data={(tasks?.documents ?? []) as unknown as Parameters<typeof DataCalendar>[0]["data"]}/>
                    </TabsContent>
                </>
                }
            </div>

        </Tabs>
    )
};

 export default TaskViewSwitcher;