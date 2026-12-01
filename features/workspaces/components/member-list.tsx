"use client";
import {Card  , CardContent , CardHeader , CardTitle} from "@/components/ui/card";
import { useWorkspaceId } from "./hooks/use-workspace-id";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import  Link  from "next/link";
import DottedSeprator from "@/components/dotted-seprator";
import { useGetMembers } from "@/features/members/api/use-get-member";
import { MemberAvtar } from "@/features/members/components/member-avtar";
import { MoreVertical } from "lucide-react";
import { DropdownMenu , DropdownMenuContent , DropdownMenuItem , DropdownMenuTrigger } from "@radix-ui/react-dropdown-menu";
import { useDeleteMember } from "@/features/members/api/use-delete-member";
import { useUpdateMember } from "@/features/members/api/use-update-member";
import { MemberRole } from "@/features/members/types";
import {useConfirm} from "@/hooks/use-confirm";

export const MemberList = () => {

    const workspaceId = useWorkspaceId();
    const [ConfrimDialogue , confirm] = useConfirm(
        "Remove member",
        "This member will be remove from the workspace",
        "destructive"
    );

    const {data, isPending, error} = useGetMembers({workspaceId});

    const {mutate:deleteMember , isPending:isDeletingMember} = useDeleteMember();
    const {mutate:updateMember , isPending:isUpdatingMember} = useUpdateMember();

    const handleUpdateMember = (memberId:string , role:MemberRole)=> {

        updateMember({
            json:{role} , 
            param:{memberId}
        });
    };
    
    const handleDeleteMember = async(memberId:string)=>{
        const ok = await confirm();
        if(!ok)return;

        deleteMember({ param:{ memberId}},{
            onSuccess:()=>{
                window.location.reload();
            },
        })
    }


    return (
       
        <Card className="h-full w-full rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/60 shadow-sm">
            <ConfrimDialogue/>
            <CardHeader className="flex flex-row items-center gap-x-4 space-y-0 p-5">
                <Button asChild variant="outline" size="sm" className="rounded-lg border-[#d9d5f2] text-[#493793] hover:bg-violet-50 hover:text-[#493793]">
                    <Link href={`/workspaces/${workspaceId}`}>
                    <ArrowLeftIcon className="size-4 mr-2" />
                    Back
                    </Link>
                </Button>
                <CardTitle className="text-xl font-bold text-slate-900">
                    Members List
                </CardTitle>
            </CardHeader>

            <div className="px-5">
                <DottedSeprator/>
            </div>
            <CardContent className="p-5">

                {isPending && <p className="text-sm text-[#686f97]">Loading members...</p>}
                {error && <p className="text-sm text-destructive">{error.message}</p>}
                {!isPending && !error && data?.documents.length === 0 && (
                    <p className="text-sm text-[#686f97]">No members found.</p>
                )}
                <div className="flex flex-col gap-3">
                {data?.documents.map((member) => (
                    <div key={member.$id} className="flex items-center gap-3 rounded-xl border border-[#dedaf3] bg-white/80 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50/60 hover:shadow-sm">
                        <MemberAvtar
                            className="size-10 border border-violet-100"
                            fallbackClassName="text-lg"
                            name={member.name}
                        />
                        <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{member.name}</p>
                            <p className="truncate text-sm text-[#686f97]">{member.email}</p>
                        </div>
                        <DropdownMenu >
                            <DropdownMenuTrigger asChild>
                                <Button className="ml-auto rounded-lg border-[#dedaf3] text-[#493793] hover:bg-violet-50 hover:text-[#493793]" variant="outline" size="icon">
                                    <MoreVertical className="size-4"/>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent side="bottom" align="end" className="rounded-xl border border-[#dedaf3] bg-gradient-to-br from-white via-white to-violet-50/90 p-2 text-slate-800 shadow-xl backdrop-blur-md">
                                <DropdownMenuItem className="cursor-pointer rounded-md px-3 py-2 font-medium focus:bg-violet-100 focus:text-[#493793] hover:bg-violet-50" onClick={ ()=>handleUpdateMember(member.$id , MemberRole.ADMIN)} disabled={isUpdatingMember}>
                                    Set as Administrator
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer rounded-md px-3 py-2 font-medium focus:bg-violet-100 focus:text-[#493793] hover:bg-violet-50" onClick={ ()=>handleUpdateMember(member.$id , MemberRole.MEMBER)} disabled={isUpdatingMember}>
                                    Set as Member
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer rounded-md px-3 py-2 font-medium text-amber-700 focus:bg-rose-50 focus:text-rose-700 hover:bg-rose-50" onClick={ ()=>handleDeleteMember(member.$id)} disabled={isDeletingMember}>
                                    Remove Member
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                ))}
                </div>
            </CardContent>      
     
        </Card>

    )
}