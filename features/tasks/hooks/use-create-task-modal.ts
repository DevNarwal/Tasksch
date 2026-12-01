import {useQueryState , parseAsBoolean} from "nuqs";

export const useCreateTaskModal = ()=>{
    const [isOpen  , setisOpen] = useQueryState(
        "create-task",
        parseAsBoolean.withDefault(false).withOptions({clearOnDefault:true})
    );

    const open = ()=>setisOpen(true);
    const close = ()=> setisOpen(false);

    return {
        isOpen,
        open,
        close,
        setisOpen

    };
};