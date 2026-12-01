"use client";

import { useMutation } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";


type RequestType = InferRequestType<typeof client.api.tasks["$post"]>;
type ResponseType = InferResponseType<typeof client.api.tasks["$post"],200>;


export const useCreateTask = () => {
  const queryClient = useQueryClient();
  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async ({json}) => {
      const response = await client.api.tasks["$post"]({json});
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return await response.json();
    },
    onSuccess:()=>{
      queryClient.invalidateQueries({queryKey:["tasks"]});
      //queryClient.invalidateQueries({queryKey:["workspaces"]});
      toast.success("Task created");
    },
    onError:()=>{
      toast.error("Fail to create task");
    }
  });

  return mutation;
};