import { parseAsString , parseAsStringEnum , useQueryStates } from "nuqs";

import { TaskStatus } from "../types";


export const useTaskFilter = ()=> {

    return useQueryStates({
        projectId:parseAsString,
        status:parseAsStringEnum(Object.values(TaskStatus)),
        assigneId:parseAsString,
        search:parseAsString,
        duedate:parseAsString,

    });

}