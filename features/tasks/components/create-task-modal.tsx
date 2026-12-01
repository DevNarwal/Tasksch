"use client";

import { ResponsiveModal } from "@/components/responsive-modal";
import { useCreateTaskModal } from "../hooks/use-create-task-modal";

import { CreateTaskFormWrapper } from "./create-task-form-wrapper";

export const CreateTaskModal = ()=>{

    const {isOpen , setisOpen ,close} = useCreateTaskModal();

    return (
        <ResponsiveModal open = {isOpen} onOpenChange={setisOpen}>
            <CreateTaskFormWrapper onCancel={close}/>
        </ResponsiveModal>
    )
}