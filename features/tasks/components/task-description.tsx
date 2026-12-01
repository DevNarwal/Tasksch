import { Task } from "../types";
import { useState } from "react";
import { PencilIcon , XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateTask } from "../api/use-update-task";

import DottedSeprator from "@/components/dotted-seprator";



interface TaskDescriptionProps{
    task:Task;
}

export const TaskDescription = ({task}:TaskDescriptionProps)=>{
   
    const [isEditing , setEditing] = useState(false);
    const [Value , setValue] = useState(task.description);

    const {mutate,isPending} = useUpdateTask();

    const handleSave = ()=>{
        mutate({
            json:{description:Value},
            param:{taskId:task.$id}
        },{
            onSuccess:()=>{
                setEditing(false);
            }
        });
    }

    return (
        <div className="p-4  rounded-lg bg-gradient-to-l from-white via-[#e7f3ff] to-[#f7faff] border-2 border-[#1234]">
            <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">Overview </p>
                <Button onClick={()=>setEditing((prev)=>!prev)} size="sm" variant={"secondary"}>

                    {isEditing ? (
                        <XIcon className="size-4 mr-2"/>
                    ):
                    ( <PencilIcon className="size-4 mr-2"/>

                    )}

                    {isEditing? "Cancle":"Edit"}
                   

                </Button>

            </div>
            <DottedSeprator className="my-4" />
            {isEditing ?(
                <div className="flex flex-col gap-y-4">
                    <Textarea
                        placeholder="Add a description...."
                        value={Value}
                        rows={4}
                        onChange={(e)=>setValue(e.target.value)}
                        disabled={isPending}
                    />
                    <Button
                        size="sm"
                        className="w-fit ml-auto"
                        onClick={handleSave}
                        disabled={isPending}
                    >
                        {isPending ? "Saving...": "Save Changes"}
                    </Button>
                </div>
            ):(
                <div >
                    {task.description ||
                        <span className="text-muted-foreground">No description set</span>
                    }
                </div>
            ) }

            
        </div>
    )

}   
