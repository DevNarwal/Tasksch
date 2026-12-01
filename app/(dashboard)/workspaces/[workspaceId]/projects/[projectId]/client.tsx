"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PencilIcon } from "lucide-react";
import { ProjectAvtar } from "@/features/projects/components/project-avtar";
import TaskViewSwitcher from "@/features/tasks/components/task-viewer-switcher";
import { useProjectId } from "@/features/projects/hooks/use-project-id";
import { useGetProject } from "@/features/projects/api/use-get-project";
import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";
import { useGetProjectAnalytics } from "@/features/projects/api/use-get-project-analytics";
import { Analytics } from "@/components/analytics";

export const ProjectIdClient = ()=>{

    const projectId = useProjectId();
    const {data:project , isLoading:isLoadingProject} = useGetProject({projectId});
    const {data:analytics,isLoading:isLoadingAnalytics} = useGetProjectAnalytics({projectId});

    const isLoading = isLoadingAnalytics || isLoadingProject;

    if(isLoading){
        return <PageLoader/>
    }
    if(!project || !analytics ){
        return <PageError/>
    }



    return (


        <div className="flex flex-col gap-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-x-2">
                    <ProjectAvtar name={project.name} image= {project.imageUrl} className="size-8"/>
                    <p className="text-lg font-semibold">{project.name}</p>
                </div>
                <div>
                    <Button   variant="secondary" className="text-black" asChild>
                        <Link href={`/workspaces/${project.workspaceId}/projects/${project.$id}/settings`}>
                        <PencilIcon className="size-4 mr-2" />
                        Edit Project
                        </Link>
                    </Button>
                </div>
            </div>
            <Analytics data={analytics}/>
            <TaskViewSwitcher hideProjectFilter/>

        </div>
    )

}