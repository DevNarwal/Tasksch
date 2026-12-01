
import {useQuery} from "@tanstack/react-query";
import {client} from "@/lib/rpc";

interface useGetWorkspaceProps{
    workspaceId:string;
}

export const useGetWorkspace =( {workspaceId}:useGetWorkspaceProps)=>{

    const querry = useQuery({

        queryKey:["workspace",workspaceId],
        queryFn:async ()=>{
            const response = await client.api.workspaces[":workspaceId"].$get({
                param:{workspaceId}
            });

            if(!response.ok){
                throw new Error(await response.text());
            }

            const {data} = await response.json();
            return data;
        },
    })
    return querry;
}