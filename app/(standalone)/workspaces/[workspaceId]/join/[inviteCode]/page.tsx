import { redirect } from "next/navigation";
import {getUser}from "@/features/auth/queries";
import { WorksapceIdJoinClient } from "./client";


const WorksapceIdJoinPage = async() =>{

    const user = await getUser();
    if(!user){
        redirect("/sign-in");
    }

    

    return (
        <WorksapceIdJoinClient/>
    )
};

export default WorksapceIdJoinPage;