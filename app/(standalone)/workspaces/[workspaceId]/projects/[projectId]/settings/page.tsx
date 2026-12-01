import { redirect } from "next/navigation";
import { ProjectIdSettingsClient } from "./client";
import { getUser } from "@/features/auth/queries";


const ProjectIdSettingPage = async()=>{

    const user = await getUser();

    if(!user) redirect("/sign-in");
    
    return( 
    <div >
        <ProjectIdSettingsClient />
    </div>
    )
};

export default ProjectIdSettingPage;