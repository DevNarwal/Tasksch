"use client";

import { useMutation } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type RequestType = InferRequestType<typeof client.api.tasks["bulk-update"]["$post"]>;
type ResponseType = InferResponseType<typeof client.api.tasks["bulk-update"]["$post"],200>;


export const useBulkUpdateTask = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useMutation<
    ResponseType,
    Error,
    RequestType
  >({
    mutationFn: async ({json}) => {
      const response = await client.api.tasks["bulk-update"]["$post"]({json});
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return await response.json();
    },
    onSuccess:()=>{
      toast.success("Tasks updated");
      // router.refresh();
      queryClient.invalidateQueries({queryKey:["tasks"]});
      
    },
    onError:()=>{
      toast.error("Fail to update tasks");
    }
  });

  return mutation;
};