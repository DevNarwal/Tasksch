"use client";
import {GoHome , GoHomeFill , GoCheckCircle , GoCheckCircleFill} from "react-icons/go";
import { SettingsIcon  , UsersIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { usePathname } from "next/navigation";

const routes = [
    {
        label:"Home",
        href:"",
        icon:GoHome,
        activeIcon:GoHomeFill,
        
    },
    {
        label:"My Task",
        href:"/tasks",
        icon:GoCheckCircle,
        activeIcon:GoCheckCircleFill,
        
    },
    {
        label:"Settings",
        href:"/settings",
        icon:SettingsIcon,
        activeIcon:SettingsIcon,
        
    },
    {
        label:"Members",
        href:"/members",
        icon:UsersIcon,
        activeIcon:UsersIcon,
        
    }

];

export const Navigation = ()=>{

    return (
        <ul className="flex flex-col gap-y-1">


            {routes.map((items)=>{
                const workspaceId = useWorkspaceId();
                const pathname= usePathname();
                const fullHref = `/workspaces/${workspaceId}${items.href}`;
                const isActive =  pathname === fullHref;
                const Icon = isActive ?items.activeIcon : items.icon;
                return (
                    <Link key={items.href} href={fullHref} >
                        <div className={cn("group flex items-center gap-2.5 p-2.5 rounded-md font-medium text-slate-200 transition hover:bg-[#493793]/80 hover:text-white" , isActive  && "bg-[#493793] shadow-sm text-white")}>
                            <Icon className={cn("size-5 text-slate-300 group-hover:text-white", isActive && "text-white")}/>{items.label}
                        </div>
                    </Link>
                );
            })}
        </ul>
    )
}