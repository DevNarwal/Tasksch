import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useGetMembers } from "@/features/members/api/use-get-member";

import { CreateTaskForm } from "./create-task-form";

import { Card , CardContent  } from "@/components/ui/card";
import { Loader } from "lucide-react";

interface CreateTaskFormWrapperProps {
    onCancel: ()=>void;
};

export const CreateTaskFormWrapper = ({onCancel}:CreateTaskFormWrapperProps)=>{

    const workspaceId = useWorkspaceId();
    
    const {data:projects ,isLoading:isLoadingProjects} = useGetProjects({workspaceId});
    const {data:members ,isLoading:isLoadingMembers} = useGetMembers({workspaceId});

    const projectOptions = projects?.rows.map((project)=>({
        id:project.$id,
        name:project.name,
        imageUrl:project.imageUrl

    }));

    const memberOptions = members?.documents.map((project)=>({
        id:project.$id,
        name:project.name,
    }));

    const isLoading = isLoadingProjects || isLoadingMembers;


    if(isLoading){

        return (
        <Card className="h-[714px] w-full rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-indigo-50/70 to-violet-50/80 shadow-xl">
            <CardContent className="flex items-center justify-center h-full">
                <Loader className="size-5 animate-spin text-[#493793]"/>

            </CardContent>
        </Card>
        );

    }

    return (
        <div>
           <CreateTaskForm onCancel={onCancel} projectOptions={projectOptions??[]} memberOptions={memberOptions ?? []}/>
        </div>
    )


    
}