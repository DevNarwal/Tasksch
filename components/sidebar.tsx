import Link from "next/link";
import Image from "next/image";
import DottedSeprator from "./dotted-seprator";
import  {Navigation}  from "./navigation";
import { WorkspaceSwitcher } from "./workspaces-switcher";
import {Projects} from "./projects";

export const Sidebar =() =>{
    return (
        <aside className="sidebar-background h-full w-full border-r border-white/10 p-4 text-slate-100">

            <Link href="/">
                <Image src="/logo.png" alt="logo" width={222} height={38}/>
            </Link> 
            <DottedSeprator className="my-4" />
            <WorkspaceSwitcher/>
            <DottedSeprator className="my-4" />

            <Navigation/>

            <DottedSeprator className="my-4" />
            <Projects/>


        </aside>
    );
};