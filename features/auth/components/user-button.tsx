"use client";

import {Avatar ,AvatarFallback  } from '@/components/ui/avatar';
import { DropdownMenu , DropdownMenuContent , DropdownMenuTrigger , DropdownMenuItem } from '@radix-ui/react-dropdown-menu';
import {DottedSeprator} from '@/components/dotted-seprator';
import { useCurrent } from '../api/use-current';
import {Loader ,LogOut} from 'lucide-react';
import { useLogout } from '../api/use-logout';

export const UserButton =()=>{

    const {data:user , isLoading} = useCurrent();
    const {mutate:logout} = useLogout();

    if(isLoading){
        return (
            <div className='size-10 rounded-full flex items-center justify-center bg-neutral-200 border-neutral-300'>
                <Loader className='size-4 animate-spin text-muted-foreground' />
            </div>
        );
    }

    if(!user){
        return null
    };

    const {name , email}=  user;
    
    const avtarFallback = name ? name.charAt(0).toUpperCase() : email.charAt(0).toUpperCase() ?? "U";

    return (
        
        <DropdownMenu modal={false}>

            <DropdownMenuTrigger className='outline-none relative '>
                <Avatar className="size-10 border border-neutral-300 transition hover:opacity-75">
                    <AvatarFallback className="flex items-center justify-center bg-white font-medium text-neutral-500">
                        {avtarFallback}
                    </AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" side="bottom" className="w-64 rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-white to-violet-50/90 p-2 text-slate-800 shadow-xl backdrop-blur-md" sideOffset={10}>
                <div className="flex items-center gap-3 rounded-xl bg-white/70 px-3 py-3">
                    <Avatar className="size-[52px] border border-neutral-300">
                        <AvatarFallback className="flex items-center justify-center bg-white text-xl font-medium text-neutral-500">
                        {avtarFallback}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col">
                        <p className="truncate text-sm font-semibold text-slate-900">{name || "User"}</p>
                        <p className="truncate text-xs text-[#686f97]">{email}</p>
                    </div>
                </div>
                <DottedSeprator className="my-2"/>

                <DropdownMenuItem
                    onClick={() => logout()}
                    className="flex h-10 cursor-pointer items-center justify-start rounded-lg px-3 font-medium text-rose-700 focus:bg-rose-50 focus:text-rose-800"
                >
                    <LogOut className="mr-2 size-4"/>
                    Log out
                </DropdownMenuItem>

            </DropdownMenuContent>

        </DropdownMenu>
        
        
    )
    
}

