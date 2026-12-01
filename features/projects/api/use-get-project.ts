import {useQuery} from "@tanstack/react-query";
import {client} from "@/lib/rpc";

interface useGetProjectProps{
    projectId:string;
}

export const useGetProject =( {projectId}:useGetProjectProps)=>{

    const querry = useQuery({

        queryKey:["project",projectId],
        queryFn:async ()=>{
            const response = await client.api.projects[":projectId"].$get({
                param:{projectId}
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