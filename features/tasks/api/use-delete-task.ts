"use client";

import { useMutation } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type RequestType = InferRequestType<typeof client.api.tasks[":taskId"]["$delete"]>;
type ResponseType = InferResponseType<typeof client.api.tasks[":taskId"]["$delete"],200>;


export const useDeleteTask = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async ({param}) => {
      const response = await client.api.tasks[":taskId"]["$delete"]({param});
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return await response.json();
    },
    onSuccess:({data})=>{
      toast.success("Project delete");
     
      queryClient.invalidateQueries({queryKey:["tasks"]});
      queryClient.invalidateQueries({queryKey:["tasks",data.$id]});
    },
    onError:()=>{
      toast.error("Fail to delete task");
    }
  });

  return mutation;
};