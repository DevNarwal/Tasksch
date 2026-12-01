
import { useState } from "react";
import { format } from "date-fns";
import { CalendarDaysIcon, FolderIcon, ListCheckIcon, UserIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGetMembers } from "@/features/members/api/use-get-member";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";

import {Select , 
    SelectContent , 
    SelectItem ,
    SelectTrigger,
    SelectValue,
    SelectSeparator,
} from "@/components/ui/select";

import { TaskStatus } from "../types";
import { useTaskFilter } from "../hooks/use-task-filters";

interface DataFilterProps{
    hideProjectFilter?:boolean;
}

export const  DataFilter = ({hideProjectFilter}:DataFilterProps)=>{
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const workspaceId= useWorkspaceId();

    const {data:projects , isLoading:isLoadingProjects} = useGetProjects({workspaceId});
    const {data:members  , isLoading:isLoadingMembers} = useGetMembers({workspaceId});

    const isLoading = isLoadingProjects || isLoadingMembers;

    const projectOptions = projects?.rows.map((project)=>({
        value:project.$id,
        label:project.name,
    }));

    const memberOptions = members?.documents.map((member)=>({
        value:member.$id,
        label:member.name,
    }));

    const [{ status ,assigneId , projectId , duedate }, setFilters] = useTaskFilter();
    const dueDateParts = duedate?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    let selectedDueDate: Date | undefined;
    if (dueDateParts) {
        const year = Number(dueDateParts[1]);
        const month = Number(dueDateParts[2]);
        const day = Number(dueDateParts[3]);
        const parsedDate = new Date(year, month - 1, day);

        if (
            parsedDate.getFullYear() === year
            && parsedDate.getMonth() === month - 1
            && parsedDate.getDate() === day
        ) {
            selectedDueDate = parsedDate;
        }
    }

    const onStatusChange = (value:string) => {

        if(value === "all"){
            setFilters({status:null});
        }
        else{
            setFilters({status: value as TaskStatus})
        }
    };
    const onAssigneIdChange = (value:string) => {

        if(value === "all"){
            setFilters({assigneId:null});
        }
        else{
            setFilters({assigneId: value as string})
        }
    };

    const onProjectChange = (value:string)=>{

        if(value === "all"){
            setFilters({projectId:null});
        }
        else{
            setFilters({projectId:value as string});
        }
    };


    if(isLoading)return null;

    return (

        <div className="flex flex-col lg:flex-row gap-2">

            <Select defaultValue={status ?? undefined} onValueChange={(value)=>onStatusChange(value)}>
                <SelectTrigger className="h-9 w-full border-[#d9d5f2] bg-white/80 text-slate-700 transition hover:border-[#493793] focus:ring-[#493793] lg:w-auto">
                    <div className="flex flex-row items-center pr-2">
                        <ListCheckIcon className="mr-2 size-4 text-[#493793]"/>
                        <SelectValue placeholder="All statuses "/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">
                            All statuses
                    </SelectItem>
                    <SelectSeparator/>
                    <SelectItem value={TaskStatus.BACKLOG} >
                        Backlog
                    </SelectItem>
                    <SelectSeparator/>
                    <SelectItem value={TaskStatus.TODO} >
                        Todo
                    </SelectItem>
                    <SelectSeparator/>
                    <SelectItem value={TaskStatus.IN_PROGRESS} >
                        In-Progress
                    </SelectItem>
                    <SelectSeparator/>
                    <SelectItem value={TaskStatus.IN_REVIEW} >
                        In_Review
                    </SelectItem>
                    <SelectSeparator/>
                    <SelectItem value={TaskStatus.DONE} >
                        Done
                    </SelectItem>
                </SelectContent>
            </Select>

            <Select defaultValue={assigneId ?? undefined} onValueChange={(value)=>onAssigneIdChange(value)}>
                <SelectTrigger className="h-9 w-full border-[#d9d5f2] bg-white/80 text-slate-700 transition hover:border-[#493793] focus:ring-[#493793] lg:w-auto">
                    <div className="flex flex-row items-center pr-2">
                        <UserIcon className="mr-2 size-4 text-[#493793]"/>
                        <SelectValue placeholder="All assignees "/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">
                        All assignees
                    </SelectItem>
                    <SelectSeparator/>
                    {memberOptions?.map((member)=>(
                        <SelectItem key = {member.value} value={member.value} >
                            {member.label}
                        </SelectItem>
                    ))}
                    
                </SelectContent>
            </Select>
            {!hideProjectFilter && (
            <Select defaultValue={projectId ?? undefined} onValueChange={(value)=>onProjectChange(value)}>
                <SelectTrigger className="h-9 w-full border-[#d9d5f2] bg-white/80 text-slate-700 transition hover:border-[#493793] focus:ring-[#493793] lg:w-auto">
                    <div className="flex flex-row items-center pr-2">
                        <FolderIcon className="mr-2 size-4 text-[#493793]"/>
                        <SelectValue placeholder="All projects "/>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">
                        All project
                    </SelectItem>
                    <SelectSeparator/>
                    {projectOptions?.map((project)=>(
                        <SelectItem key = {project.value} value={project.value} >
                            {project.label}
                        </SelectItem>
                    ))}
                    
                </SelectContent>
            </Select>
            )}
            <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                    <Button
                        aria-label="Filter by due date"
                        className="h-9 w-full justify-start rounded-lg border-[#493793] bg-[#493793] text-white hover:bg-[#493793]/90 hover:text-white lg:w-auto"
                        variant="outline"
                    >
                        <CalendarDaysIcon className="mr-2 size-4" />
                        {selectedDueDate
                            ? format(selectedDueDate, "PPP")
                            : "Due date"}
                    </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="rounded-xl border-[#d9d5f2] shadow-lg">
                    <Calendar className="bg-white"
                        mode="single"
                        selected={selectedDueDate}
                        onSelect={(date) => {
                            setFilters({
                                duedate: date
                                    ? [
                                          date.getFullYear(),
                                          String(date.getMonth() + 1).padStart(2, "0"),
                                          String(date.getDate()).padStart(2, "0"),
                                      ].join("-")
                                    : null,
                            });
                            if (date) {
                                setIsCalendarOpen(false);
                            }
                        }}
                    />
                    {duedate && (
                        <div className="border-t p-2">
                            <Button
                                className="bg-[#493793] text-white hover:bg-[#493793]/90 hover:text-white"
                                variant="secondary"
                                onClick={() => {
                                    setFilters({ duedate: null });
                                    setIsCalendarOpen(false);
                                }}
                                size="sm"
                               
                            >
                                Clear date
                            </Button>
                        </div>
                    )}
                </PopoverContent>
            </Popover>

        </div>
    )


}