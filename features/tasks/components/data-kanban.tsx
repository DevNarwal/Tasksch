import {
    DragDropContext,
    Droppable,
    Draggable,
    type DropResult,
} from "@hello-pangea/dnd";

import React , {useCallback , useEffect , useState} from "react";
import { PopulatedTask, TaskStatus } from "../types";

import { KanbanCard } from "./kanban-card";

const boards:TaskStatus[] =[
    TaskStatus.BACKLOG,
    TaskStatus.TODO,
    TaskStatus.IN_PROGRESS,
    TaskStatus.IN_REVIEW,
    TaskStatus.DONE,

];

type TaskState = {
    [key in TaskStatus]:PopulatedTask[]
};


import { KanbanColumnHeader } from "./kanban-column-header";

const statusborderMap:Record<TaskStatus , React.ReactNode> ={

    [TaskStatus.BACKLOG]:"border-pink-500",
    [TaskStatus.TODO]:"border-red-500",
    [TaskStatus.IN_PROGRESS]:"border-yellow-500",
    [TaskStatus.IN_REVIEW]:"border-blue-500",
    [TaskStatus.DONE]:"border-emerald-500",

    
};

interface DataKanbanProps {
    data:PopulatedTask[];
    onChange:(tasks:{$id:string , status:TaskStatus, position:number}[])=>void;
}

export const DataKanban = ({data,onChange}:DataKanbanProps)=>{

    const [tasks,setTasks] = useState<TaskState>(()=>{

        const initialTasks :TaskState = {

            [TaskStatus.BACKLOG]:[],
            [TaskStatus.TODO]:[],
            [TaskStatus.IN_PROGRESS]:[],
            [TaskStatus.IN_REVIEW]:[],
            [TaskStatus.DONE]:[],
        };
        
        data.forEach((task)=>{
            initialTasks[task.status].push(task);
        });

        Object.keys(initialTasks).forEach((status)=>{
            initialTasks[status as TaskStatus].sort((a,b)=> a.position - b.position);
        });

        return initialTasks;

    })

    useEffect(()=>{
        const newTasks :TaskState = {
        [TaskStatus.BACKLOG]:[],
        [TaskStatus.TODO]:[],
        [TaskStatus.IN_PROGRESS]:[],
        [TaskStatus.IN_REVIEW]:[],
        [TaskStatus.DONE]:[],
        };

        data.forEach((task)=>{
            newTasks[task.status].push(task);
        });

        Object.keys(newTasks).forEach((status)=>{
            newTasks[status as TaskStatus].sort((a,b)=> a.position - b.position);
        });

        setTasks(newTasks);

    },[data]);

    const onDragEnd = useCallback((result:DropResult)=>{

        if(!result.destination)return;

        const {source , destination } = result;

        const sourceStatus = source.droppableId as TaskStatus;
        const destStatus = destination.droppableId as TaskStatus;

        let updatesPayload :  {$id:string; status:TaskStatus; position:number }[]=[];

        setTasks((prevTasks)=>{

            const newTasks= {...prevTasks};

            //safely remote the task from the source column
            const sourceColumn = [...newTasks[sourceStatus]];
            const [moveTask] = sourceColumn.splice(source.index,1);

            //if there's no moved task 
            

            if(!moveTask){
                console.error("No task found at the source index");
                return prevTasks;
            }

            //create a new task object with potentially uploaded status

            const updatedMovedTask = sourceStatus !== destStatus
                                ?{...moveTask , status:destStatus}
                                :moveTask;
            
            //update the source column
            newTasks[sourceStatus]= sourceColumn;

            //add the task to the destination column

            const destColumn = [...newTasks[destStatus]];
            destColumn.splice(destination.index , 0 , updatedMovedTask);
            newTasks[destStatus]=destColumn;

            //prepare minimal updates payloads

            updatesPayload=[];

            //always update the moved task
            updatesPayload.push({
                $id:updatedMovedTask.$id,
                status:destStatus,
                position:Math.min((destination.index+1)*1000 , 1_000_000)
            })

            //update positions for affected task in the determinatnt column

            newTasks[destStatus].forEach((task , index)=>{
                if(task && task.$id !== updatedMovedTask.$id){

                    const newPosition = Math.min((index+1)*1000 , 1_000_000);
                    if(task.position !== newPosition){
                        updatesPayload.push({
                            $id:task.$id,
                            status:destStatus,
                            position:newPosition,
                        });
                    }
                }
            });

            //if the task moved between column , update positions int the source column 

            if(sourceStatus !==destStatus){

                newTasks[sourceStatus].forEach((task , index)=>{

                    const newPosition = Math.min((index+1)*1000 , 1_000_000);

                    if(task.position !== newPosition){
                        updatesPayload.push({
                            $id:task.$id,
                            status:sourceStatus,
                            position:newPosition
                        });
                    }
                });


            }

            return newTasks;
            
        });

        onChange(updatesPayload);

    },[onChange]);


    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex overflow-x-auto">
               {boards.map((board)=>{
                    return(
                       <div key={board} className={`flex-1 mx-2 bg-white p-1.5 rounded-md border-2 min-w-[200px]  ${statusborderMap[board]} `}>
                            <KanbanColumnHeader 
                            board={board}
                            taskCount={tasks[board].length}
                            />
                             <Droppable droppableId={board} >
                                {(provided)=>(
                                    <div
                                        {...provided.droppableProps}
                                        ref= {provided.innerRef}
                                        className="min-h-[200px] py-1.5 "
                                    >
                                        {tasks[board].map((task , index)=>(

                                            <Draggable
                                            key= {task.$id }
                                            draggableId={task.$id}
                                            index={index}
                                            >
                                                {(provided)=>(
                                                    <div
                                                        ref= {provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        
                                                    >
                                                        <KanbanCard task = {task}/>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                 )}
                             </Droppable>

                       </div> 
                    )
               })}
            </div>
        </DragDropContext>
    );
};