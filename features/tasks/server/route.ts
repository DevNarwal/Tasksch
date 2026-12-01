import {Hono} from "hono";
import {z} from "zod";
import { zValidator } from "@hono/zod-validator";
import { ID } from "node-appwrite";
import { Query } from "node-appwrite";

import { getMember } from "@/features/members/utils";
import { Project } from "@/app/(dashboard)/workspaces/[workspaceId]/projects/types";

import { Database_ID , Task_ID  , Project_ID, Member_ID} from "@/config";
import { createAdminClient } from "@/lib/appwrite";
import { sessionMiddleware } from "@/lib/session-middleware";

import { createTaskSchema } from "../schemas";
import { TaskStatus,Task } from "../types";



const  app=new Hono ()
        .get("/",
            sessionMiddleware,
            zValidator(
                "query",
                z.object({
                    workspaceId:z.string(),
                    projectId:z.string().nullish(),
                    assigneId:z.string().nullish(),
                    status:z.nativeEnum(TaskStatus).nullish(),
                    search:z.string().nullish(),
                    dueDateStart:z.string().nullish(),
                    dueDateEnd:z.string().nullish()
                })
            ),
            async(c)=>{
                const {users} = await createAdminClient();
                const databases = c.get("tablesDB");
                const user = c.get("user");

                const {workspaceId,projectId , status,search,assigneId,dueDateStart,dueDateEnd} = c.req.valid("query");

                const member = await getMember({
                    databases,
                    workspaceId,
                    userId:user.$id
                    }
                );

                if(!member){
                    return c.json({error:"Unauthrized"},401);
                }
                
                const query = [
                    Query.equal("workspaceId",workspaceId),
                    Query.orderDesc("$createdAt"),
                ];

                if(projectId){
                    query.push(Query.equal("projectId",projectId));
                }

                if(assigneId){
                    query.push(Query.equal("assigneId",assigneId));
                }
                if(status){
                    query.push(Query.equal("status",status));
                }
                if(search){
                    query.push(Query.search("name",search));
                }
                if(dueDateStart && dueDateEnd){
                    query.push(
                        Query.greaterThanEqual("dueDate",dueDateStart),
                        Query.lessThan("dueDate",dueDateEnd)
                    );
                }


                const tasks = await databases.listRows<Task>(
                    Database_ID,
                    Task_ID,
                    query
                );

                const projectIds = tasks.rows.map((task)=>task.projectId);
                const assigneIds = tasks.rows.map((task)=>task.assigneId);
                
                const projects = await databases.listRows<Project>(
                    Database_ID,
                    Project_ID,
                    projectIds.length > 0 ? [Query.contains("$id",projectIds)] :[]
                );

                const members = await databases.listRows(
                    Database_ID,
                    Member_ID,
                    assigneIds.length > 0 ? [Query.contains("$id",assigneIds)] :[]
                );

                const assignees = await Promise.all(
                    members.rows.map(async(member)=>{
                        const user= await users.get(member.UserId);

                        return {
                            ...member,
                            name:user.name,
                            email:user.email
                        }
                    })
                )

                const populateTasks = tasks.rows.map((task)=>{

                    const project = projects.rows.find(
                        (project)=> project.$id === task.projectId,
                    );

                    const assignee = assignees.find(
                        (assignee)=>assignee.$id === task.assigneId,
                    );

                    return {
                        ...task,
                        project,
                        assignee,
                    };
                });

                return c.json({
                    data:{
                        ...tasks,
                        documents:populateTasks
                    }
                });


            }
        )
        .patch("/:taskId" , 
            sessionMiddleware ,
            zValidator("json",createTaskSchema.partial()),
            async(c)=>{

                const user= c.get("user");
                const databases = c.get("tablesDB");
                const {
                    name,
                    status,
                    description,
                    projectId,
                    dueDate,
                    assigneId

                }= c.req.valid("json");
                
                const {taskId} = c.req.param();

                const exisitingTask = await databases.getRow<Task>(
                    Database_ID,
                    Task_ID,
                    taskId
                );


                const member  = await getMember({
                    databases,
                    workspaceId:exisitingTask.workspaceId,
                    userId:user.$id,
                });

                if(!member){
                    return c.json({error:"Unauthorized"},401);
                }

               

                

                const task = await databases.updateRow(
                    Database_ID,
                    Task_ID,
                    taskId,

                    {
                        name,
                        status,
                        projectId,
                        dueDate,
                        assigneId,
                        description
                    },

                )

                return c.json({data:task});
            }
        )
        .post("/" , 
            sessionMiddleware ,
            zValidator("json",createTaskSchema),
            async(c)=>{

                const user= c.get("user");
                const databases = c.get("tablesDB");
                const {
                    name,
                    status,
                    workspaceId,
                    projectId,
                    dueDate,
                    assigneId

                }= c.req.valid("json");

                const member  = await getMember({
                    databases,
                    workspaceId,
                    userId:user.$id,
                });

                if(!member){
                    return c.json({error:"Unauthorized"},401);
                }

                const highestPositionPeak = await databases.listRows(
                    Database_ID,
                    Task_ID,
                    [
                        Query.equal("status",status),
                        Query.equal("workspaceId",workspaceId),
                        Query.orderAsc("position"),
                        Query.limit(1)

                    ]
                );

                const newPosition = highestPositionPeak.rows.length > 0 ?highestPositionPeak.rows[0].position +1000 :1000;

                const task = await databases.createRow(
                    Database_ID,
                    Task_ID,
                    ID.unique(),

                    {
                        name,
                        status,
                        workspaceId,
                        projectId,
                        dueDate,
                        assigneId,
                        position:newPosition,
                    }

                )

                return c.json({data:task});
            }
        )
        .delete("/:taskId",
            sessionMiddleware,
            async(c)=>{

                const user = c.get("user");
                const databases = c.get("tablesDB");
                const {taskId} = c.req.param();

                const task = await databases.getRow<Task>(
                    Database_ID,
                    Task_ID,
                    taskId,
                );

                const member= await getMember({
                    databases,
                    workspaceId:task.workspaceId,
                    userId:user.$id,

                });

                if(!member){
                    return c.json({error:"Unauthorized"},401);
                }

                await databases.deleteRow(
                    Database_ID,
                    Task_ID,
                    taskId
                );

                return c.json({data:{$id:task.$id}});

            }
        )
        .get("/:taskId",
            sessionMiddleware,
            async(c)=>{
                const {taskId}=c.req.param();
                const currentUser = c.get("user");
                const databases= c.get("tablesDB");
                const {users} = await createAdminClient();
                
                const task = await databases.getRow<Task>(
                    Database_ID,
                    Task_ID,
                    taskId
                );

                const currentMember = await getMember({
                    databases,
                    workspaceId:task.workspaceId,
                    userId:currentUser.$id
                });
                if(!currentMember){

                    return c.json({error:"Unauthorized"},401);
                }

                const project = await databases.getRow<Project>(
                    Database_ID,
                    Project_ID,
                    task.projectId
                );

                const member = await databases.getRow(
                    Database_ID,
                    Member_ID,
                    task.assigneId,
                );

                const user = await users.get(member.UserId);

                const assignee = {
                    ...member,
                    name:user.name,
                    email:user.email,
                };

                return c.json({
                    data:{
                        ...task,
                        project,
                        assignee
                    }
                });





            }
        )
        .post("/bulk-update",
            sessionMiddleware , 
            zValidator("json" ,
                 z.object({
                    
                    tasks: z.array(
                        z.object({
                            $id:z.string() , 
                            status:z.nativeEnum(TaskStatus),
                            position:z.number().int().positive().min(100).max(1_00_000),
                        })
                    ) 
                 })
            ),
            async(c)=>{

                const databases = c.get("tablesDB");
                const user = c.get("user");
                
                const  {tasks} =  await c.req.valid("json");
                 
                const taskToUpdate = await databases.listRows<Task>(
                    Database_ID , 
                    Task_ID , 
                    [Query.contains("$id" , tasks.map((task)=>task.$id))]
                );

                const workspaceIds = new Set(taskToUpdate.rows.map(task=> task.workspaceId));

                if(workspaceIds.size !==1){

                    return c.json({error:"All tasks must be belong to same workspace"});
                }

                const workspaceId = workspaceIds.values().next().value;

                if(!workspaceId)return c.json({erro:"Unauthorized"},401);

                const member = await getMember({
                    databases , 
                    workspaceId , 
                    userId:user.$id
                });

                if(!member){
                    return c.json({erro:"Unauthorized"},401);
                }

                const updatedTasks = await Promise.all(
                    tasks.map(async (task)=>{
                        const {$id , status , position} = task;

                        return databases.updateRow<Task>(
                            Database_ID , 
                            Task_ID ,
                            $id,
                            {status,position}
                        );
                    })
                );

                return c.json({data:updatedTasks});
            }
        )

export default app;