"use client";

import { useState } from "react";
import { useGetMembers } from "@/features/members/api/use-get-member";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useGetTasks } from "@/features/tasks/api/use-get-tasks";
import { useGetWorkspaceAnalytics } from "@/features/workspaces/api/use-get-workspace-analytics";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";
import { useCreateProjectModal } from "@/features/projects/hooks/use-create-project-modal";
import { useCreateTaskModal } from "@/features/tasks/hooks/use-create-task-modal";
import { Analytics } from "@/components/analytics";
import { Button } from "@/components/ui/button";
import { ArrowRight, CalendarIcon, Circle, MoreVertical, PlusIcon, Search } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import  Link  from "next/link";

import {Card , CardContent} from "@/components/ui/card";
import { Project } from "./projects/types";
import { ProjectAvtar } from "@/features/projects/components/project-avtar";

import { MemberAvtar } from "@/features/members/components/member-avtar";


export const WorkspaceIdClient = () =>{
    const workspaceId = useWorkspaceId();

    const {data:analytics , isLoading:isLoadingAnalytics} = useGetWorkspaceAnalytics({workspaceId});
    const {data:projects  , isLoading:isLoadingProjects} = useGetProjects({workspaceId});
    const {data:members , isLoading:isLoadingMembers} = useGetMembers({workspaceId});
    const {data:tasks , isLoading:isLoadingTasks} = useGetTasks({workspaceId});

    const {open:createProject}  = useCreateProjectModal();
    


    const isLodaing = isLoadingAnalytics || isLoadingMembers || isLoadingProjects || isLoadingTasks;
    


    if(isLodaing){
        return <PageLoader/>
    }

    if(!analytics || !projects || !members || !tasks){
        return <PageError/>
    }   





    

    return (
        <div className="h-full flex flex-col gap-y-5">
            <Analytics data= {analytics}  />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <TaskList data={tasks.documents} total = {tasks.total} />
                <ProjectList data={projects.rows as Project[]} total={projects.total}/>
                <MemberList data={members.documents} total={members.total} />
            </div>
        </div>
    )
};


interface TaskListProps{
    data: {
        $id: string;
        name: string;
        dueDate: string;
        project?: { name: string };
    }[];
    total:number;
}

export const TaskList = ({data,total}:TaskListProps)=>{
    const {open:createTask} = useCreateTaskModal();
    const workspaceId = useWorkspaceId();
    const [isSearching, setIsSearching] = useState(false);
    const [query, setQuery] = useState("");
    const visibleTasks = data
        .filter((task) => task.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 4);

    return(
        <div className="col-span-1">
            <div className="flex h-full min-h-[360px] flex-col rounded-2xl border border-indigo-100 bg-white/75 p-5 shadow-sm backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-indigo-100/80 pb-3">
                     <p className="text-xl font-bold text-slate-900">Tasks ({total})</p>
                     <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Search tasks"
                            onClick={() => setIsSearching((open) => !open)}
                            className="text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                        >
                            <Search className="size-5"/>
                        </Button>
                        <Button
                            size="icon"
                            onClick={createTask}
                            aria-label="Create task"
                            className="size-10 rounded-xl bg-violet-600 text-white shadow-sm hover:bg-violet-700"
                        >
                            <PlusIcon className="size-5"/>
                        </Button>
                     </div>
                </div>

                {isSearching && (
                    <input
                        autoFocus
                        aria-label="Filter tasks"
                        placeholder="Search tasks..."
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        className="mt-3 rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm outline-none focus:border-violet-400"
                    />
                )}
                <ul className="mt-3 flex flex-1 flex-col gap-y-2">
                    {visibleTasks.map((task)=>(
                        <li key={task.$id}>
                            <Link href={`/workspaces/${workspaceId}/tasks/${task.$id}`}>
                                <Card className="rounded-xl border-indigo-100/80 bg-white/80 shadow-none transition hover:border-violet-200 hover:bg-violet-50/50">
                                    <CardContent className="flex items-center gap-3 p-3">
                                        <Circle className="size-7 shrink-0 text-indigo-300" strokeWidth={1.5}/>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-slate-900">{task.name}</p>
                                            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                                                <CalendarIcon className="size-3 shrink-0"/>
                                                <span className="truncate">{task.project?.name ?? "No project"}</span>
                                                <span className="size-1 shrink-0 rounded-full bg-slate-400"/>
                                                <span className="shrink-0">{formatDistanceToNow(new Date(task.dueDate))}</span>
                                            </div>
                                        </div>
                                        <MoreVertical className="size-4 shrink-0 text-slate-500"/>
                                    </CardContent>
                                </Card>
                            </Link>
                        </li>
                    ))}
                    {visibleTasks.length === 0 && (
                        <li className="py-8 text-center text-sm text-muted-foreground">No tasks found</li>
                    )}
                </ul>
                <Button
                    variant="outline"
                    asChild
                    className="mt-3 w-full rounded-xl border-indigo-100 bg-violet-50/70 font-semibold text-violet-700 hover:bg-violet-100 hover:text-violet-800"
                >
                    <Link href={`/workspaces/${workspaceId}/tasks`}>
                        Show All <ArrowRight className="size-4"/>
                    </Link>
                </Button>
            </div>
        </div> 
    )
}
interface ProjectListProps{
    data:Project[];
    total:number;
}

export const ProjectList = ({data,total}:ProjectListProps)=>{
    const {open:createProject} = useCreateProjectModal();
    const workspaceId = useWorkspaceId();
    return(
        <div className="col-span-1">
            <div className="flex h-full min-h-[360px] flex-col rounded-2xl border border-indigo-100 bg-white/75 p-5 shadow-sm backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-indigo-100/80 pb-3">
                     <p className="text-xl font-bold text-slate-900">Projects ({total})</p>
                     <Button
                        size="icon"
                        onClick={createProject}
                        aria-label="Create project"
                        className="size-10 rounded-xl bg-violet-600 text-white shadow-sm hover:bg-violet-700"
                     >
                        <PlusIcon className="size-5"/>
                     </Button>
                </div>

                <ul className="mt-3 flex flex-1 flex-col gap-y-3">
                    {data.map((project)=>(
                        <li key={project.$id}>
                            <Link href={`/workspaces/${workspaceId}/projects/${project.$id}`}>
                                <Card className="rounded-2xl border-indigo-100 bg-gradient-to-r from-blue-50/90 via-white to-violet-50/90 shadow-none transition hover:border-violet-200 hover:shadow-sm">
                                    <CardContent className="flex items-center gap-x-4 p-4">
                                        <ProjectAvtar className="size-12 rounded-full" name={project.name} image={project.imageUrl}/>
                                        <p className="min-w-0 flex-1 truncate text-base font-semibold text-slate-900">{project.name}</p>
                                        <ArrowRight className="size-5 text-violet-600"/>
                                    </CardContent>
                                </Card>
                            </Link>
                        </li>
                    ))}
                    {data.length === 0 && (
                        <li className="py-8 text-center text-sm text-muted-foreground">No projects found</li>
                    )}
                </ul>
            </div>
        </div> 
    )
}
interface MemberListProps{
    data: {
        $id: string;
        name: string;
        email: string;
    }[];
    total:number;
}

export const MemberList = ({data,total}:MemberListProps)=>{
   
    const workspaceId = useWorkspaceId();
    return(
        <div className="col-span-1">
            <div className="flex h-full min-h-[360px] flex-col rounded-2xl border border-indigo-100 bg-white/75 p-5 shadow-sm backdrop-blur-sm">
                <div className="flex items-center justify-between border-b border-indigo-100/80 pb-3">
                     <p className="text-xl font-bold text-slate-900">Members ({total})</p>
                </div>

                <ul className="mt-3 flex flex-1 flex-col gap-y-2">
                    {data.map((member)=>(
                        <li key={member.$id}>
                            <Link href={`/workspaces/${workspaceId}/members`}>
                                <Card className="rounded-xl border-indigo-100/80 bg-white/80 shadow-none transition hover:border-violet-200 hover:bg-violet-50/50">
                                    <CardContent className="flex items-center gap-3 p-3">
                                        <MemberAvtar className="size-10 shrink-0" name={member.name}/>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-slate-900">{member.name}</p>
                                            <span className="block truncate text-xs text-slate-500">{member.email}</span>
                                        </div>
                                        <MoreVertical className="size-4 shrink-0 text-slate-500"/>
                                    </CardContent>
                                </Card>
                            </Link>
                        </li>
                    ))}
                    {data.length === 0 && (
                        <li className="py-8 text-center text-sm text-muted-foreground">No members found</li>
                    )}
                </ul>
                <Button
                    variant="outline"
                    asChild
                    className="mt-3 w-full rounded-xl border-indigo-100 bg-violet-50/70 font-semibold text-violet-700 hover:bg-violet-100 hover:text-violet-800"
                >
                    <Link href={`/workspaces/${workspaceId}/members`}>
                        Show All <ArrowRight className="size-4"/>
                    </Link>
                </Button>
            </div>
        </div> 
    )
}