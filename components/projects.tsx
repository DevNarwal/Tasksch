"use client";

import {RiAddCircleFill} from "react-icons/ri";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCreateProjectModal } from "@/features/projects/hooks/use-create-project-modal";
import { ProjectAvtar } from "@/features/projects/components/project-avtar";

interface ProjectListItem {
    $id: string;
    imageUrl: string;
    name: string;
}

interface ProjectLinkProps {
    workspaceId: string;
    project: ProjectListItem;
    pathname: string | null;
}

export const Projects = ()=>{
    const workspaceId= useWorkspaceId();
    const {open} = useCreateProjectModal();
    const {data} =  useGetProjects({workspaceId});
    const pathname = usePathname();
    return (

        <div className="flex flex-col gap-y-2">
                <div className="flex items-center justify-between">
                <p className="text-xs uppercase text-slate-300">Projects</p>
                <RiAddCircleFill onClick={open} className="size-5 text-slate-300 cursor-pointer hover:opacity-75 transition"/>
                </div>

                {data?.rows.map((project)=>{

                    const href = `/workspaces/${workspaceId}/projects/${project.$id}`;
                    const isActive = pathname === href;

                    return (
                        <Link href={href} key={project.$id}>
                            <div 
                            className={cn("flex items-center gap-2.5 p-2.5 rounded-md border-2 border-white/20 text-slate-200 transition cursor-pointer hover:bg-[#493793]/80 hover:text-white hover:border-none", isActive && "border-none bg-[#493793] text-white shadow-sm hover:bg-[#493793]/80")}>
                            <ProjectAvtar image={project.imageUrl} name={project.name} className="size-6"/>
                            <span className="truncate">{project.name}  </span>
                            </div>
                        </Link>
                    )
                    
                })}
        </div>
    );
};

export default Projects;