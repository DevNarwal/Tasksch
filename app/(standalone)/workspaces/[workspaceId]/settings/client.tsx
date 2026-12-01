"use client";

import { EditWorkspaceForm } from "@/features/workspaces/components/edit-workspace-form";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";

import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";

import { useGetWorkspace } from "@/features/workspaces/api/use-get-workspace";


export const WorksapceIdSettingClient = ()=>{

    const workspaceId = useWorkspaceId();
    const {data:initialValues , isLoading} = useGetWorkspace({workspaceId});
    
        if(isLoading){
            return (
                <PageLoader />
    
    
            )
        }
        if(!initialValues){
            return <PageError/>
        }
    
    return (
        <div className="w-full">
                <EditWorkspaceForm initialValues={initialValues}/>
        </div>
    )

}