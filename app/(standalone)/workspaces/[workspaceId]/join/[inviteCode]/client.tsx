"use client";

import { JoinWorkspaceForm } from "@/features/workspaces/components/join-workspace-form";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { useGetWorkspaceInfo } from "@/features/workspaces/api/use-get-workspace-info";
import { PageLoader } from "@/components/page-loader";
import { PageError } from "@/components/page-error";

export const  WorksapceIdJoinClient = ()=>{

    const workspaceId= useWorkspaceId();
    const {data:initialValues , isLoading} = useGetWorkspaceInfo({workspaceId});
    
    if(isLoading){
        return <PageLoader/>
    }
    if(!initialValues){
        return <PageError/>
    }

    return (

        

        <div className="w-full lg:max-w-xl">
            <JoinWorkspaceForm initialValues={initialValues} />    
        </div>

    )

}