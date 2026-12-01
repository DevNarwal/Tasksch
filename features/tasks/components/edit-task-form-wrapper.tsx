import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useGetMembers } from "@/features/members/api/use-get-member";

import { EditTaskForm } from "./edit-task-form";

import { Card , CardContent  } from "@/components/ui/card";
import { Loader } from "lucide-react";
import { PageError } from "@/components/page-error";

import { useGetTask } from "../api/use-get-task";

interface EditTaskFormWrapperProps {
    onCancel: ()=>void;
    id:string, 
};

export const EditTaskFormWrapper = ({onCancel,id}:EditTaskFormWrapperProps)=>{

    const workspaceId = useWorkspaceId();
    const {
        data:initialValue,
        isLoading:isLoadingTask,
        error:taskError,
    } = useGetTask({taskId:id});

    const {
        data:projects,
        isLoading:isLoadingProjects,
        error:projectsError,
    } = useGetProjects({workspaceId});
    const {
        data:members,
        isLoading:isLoadingMembers,
        error:membersError,
    } = useGetMembers({workspaceId});

    const projectOptions = projects?.rows.map((project)=>({
        id:project.$id,
        name:project.name,
        imageUrl:project.imageUrl

    }));

    const memberOptions = members?.documents.map((project)=>({
        id:project.$id,
        name:project.name,
    }));

    const isLoading = isLoadingProjects || isLoadingMembers || isLoadingTask;


    if(isLoading){
        return (
        <Card className="w-full h-[714px]">
            <CardContent className="flex items-center justify-center h-full">
                <Loader className="size-5 animate-spin text-muted-foreground"/>
            </CardContent>
        </Card>
        );
    }

    const error = taskError ?? projectsError ?? membersError;
    if(error){
        return <PageError message={error.message || "Unable to load task details."} />;
    }

    if(!initialValue){
        return <PageError message="Task not found." />;
    }

    return (
        <EditTaskForm
            onCancel={onCancel}
            initialValues={initialValue}
            projectOptions={projectOptions ?? []}
            memberOptions={memberOptions ?? []}
        />
    )
}