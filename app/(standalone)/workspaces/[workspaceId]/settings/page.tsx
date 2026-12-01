import { getUser} from '@/features/auth/queries'
import { redirect } from 'next/navigation';

import { WorksapceIdSettingClient } from './client';

const WorksapceIdSettingPage = async()=>{

    const user = await getUser();

    if(!user) redirect("/sign-in");

   
     
    return (
        <WorksapceIdSettingClient/>
    )

};


export default WorksapceIdSettingPage;
