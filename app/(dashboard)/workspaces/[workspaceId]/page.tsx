import { getUser} from "@/features/auth/queries";
import { redirect } from "next/navigation";
import { WorkspaceIdClient } from "./client";

const WorkspaceIdPage = async()=>{
    const user = await getUser();
      if(!user){
        redirect("/sign-in");
      }
    return (
        <WorkspaceIdClient/>
    );
};
export  default WorkspaceIdPage;