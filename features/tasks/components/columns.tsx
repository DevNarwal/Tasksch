"use client";

import { ArrowUpDown } from "lucide-react";

import { ColumnDef } from "@tanstack/react-table";
import type { Task } from "../types";
import type { Project } from "@/app/(dashboard)/workspaces/[workspaceId]/projects/types";
import { Button } from "@/components/ui/button";

import {ProjectAvtar}from "@/features/projects/components/project-avtar";
import { MemberAvtar } from "@/features/members/components/member-avtar";


import {Models} from "node-appwrite";
import { TaskDate } from "./due-date";
import { Badge } from "@/components/ui/badge";
import { snakeCaseToTitleCase } from "@/lib/utils";
import { TaskActions } from "./task-actions";
import { MoreVertical } from "lucide-react";

type TaskWithRealtions = Task & {
    project?: Project;
    assignee?:Models.Row &{
        name:string,
        email:string,
    }
};


export const columns:ColumnDef<TaskWithRealtions>[]= [
    {
        accessorKey:"name",
        header:({column})=>{
            return (
                <Button variant="secondary" className="text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                    onClick={()=>column.toggleSorting(column.getIsSorted()==='asc')}
                    >
                    <ArrowUpDown/>
                    Task Name
                </Button>
            )
        },
        cell :({row})=>{
            const name = row.original.name;

            return <p className="line-clamp-1">{name}</p>
        }  
    },
    {
        id: "project",
        accessorFn: (task) => task.project?.name ?? "",
        header:({column})=>{
            return(
                <Button variant="secondary" className="text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                onClick = {()=>column.toggleSorting(column.getIsSorted()==='asc')}>
                    <ArrowUpDown/>
                    Project
                </Button>
            )
        },
        cell:({row})=>{

            const project = row.original.project;
            if (!project) {
                return <p className="line-clamp-1">—</p>;
            }

            return(
                <div className="flex items-center gap-x-2 font-medium">
                    <ProjectAvtar
                        className="size-6"
                        name={project.name}
                        image={project.imageUrl}
                    />
                    <p className="line-clamp-1">{project.name}</p>
                </div>
            )
        }
    },
    {
        accessorKey:"assignee",
        header:({column})=>{
            return(
                <Button variant="secondary" className="text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                    onClick={()=>column.toggleSorting(column.getIsSorted()==='asc')}
                    >
                    <ArrowUpDown/>
                    Asignee
                </Button>
            )
        },
        cell:({row})=>{
            const assignee = row.original.assignee;
            if(!assignee)return (
                <p className="line-clamp-1">-</p>
            )

            return (
                <div className="flex items-center gap-x-2 font-medium">
                    <MemberAvtar
                        className="size-7"
                        name={assignee.name}
                        fallbackClassName="text-xs bg-white font-bold"
                        
                    />
                    <p className="line-clamp-1">{assignee.name}</p>
                </div>
            )

            

        }
    },
    {
        accessorKey:"dueDate",
        header:({column})=>{
            return(
                <Button variant="secondary" className="text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                    onClick={()=>column.toggleSorting(column.getIsSorted()==='asc')}
                    >
                    <ArrowUpDown/>
                    Due-date
                </Button>
            )
        },
        cell:({row})=>{
            const duedate = row.original.dueDate;
            

            return (
                
                   <TaskDate value={duedate}  />
               
            )

            

        }
    },
    {
        accessorKey:"status",
        header:({column})=>{
            return(
                <Button variant="secondary" className="text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                    onClick={()=>column.toggleSorting(column.getIsSorted()==='asc')}
                    >
                    <ArrowUpDown/>
                    Status
                </Button>
            )
        },
        cell:({row})=>{
            const status = row.original.status;
            

            return (
                
                <Badge variant={status}>{snakeCaseToTitleCase(status)}</Badge>
               
            )

            

        }
    },
    {
        id:"actions",
        cell:({row})=>{
            const id=row.original.$id;
            const projectId = row.original.projectId;

            if(!projectId){

                return (<p className="line-clamp-1">-</p>)
            }

            return(
                <TaskActions id={id} projectId={projectId}>

                    <Button variant="ghost" className="size-8 p-0 bg-white"> 
                        <MoreVertical className="size-4" />
                    </Button>
                </TaskActions>
            )
        }
    },
];
