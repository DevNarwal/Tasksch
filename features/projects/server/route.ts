import {z} from "zod";
import {Hono} from "hono";
import { zValidator } from "@hono/zod-validator";
import { Query } from "node-appwrite";

import { getMember } from "@/features/members/utils";

import { sessionMiddleware } from "@/lib/session-middleware";   
import {Database_ID , Project_ID ,Task_ID } from "@/config";

import { createProjectSchema , updateProjectSchema } from "../schemas";

import { Image_Bucket_ID } from "@/config";
import { ID } from "node-appwrite";

import { Project } from "@/app/(dashboard)/workspaces/[workspaceId]/projects/types";
import { startOfMonth ,endOfMonth, subMonths } from "date-fns";
import { TaskStatus } from "@/features/tasks/types";

const app = new Hono()
            .post("/", sessionMiddleware,
                zValidator("form", createProjectSchema) , 
                async (c) => {
                    const databases = c.get("tablesDB");
                    const user = c.get("user");
                    const storage = c.get("storage");

                    const { name ,imageUrl , workspaceId } = c.req.valid("form");

                    const member = await getMember({
                            databases,
                            workspaceId,
                            userId:user.$id
                        }
                    );

                    let uploadedImageUrl: string | undefined;

                    if(imageUrl instanceof File){
                        const file = await storage.createFile(
                            Image_Bucket_ID,
                            ID.unique(),
                            imageUrl,
                        );
                    
                        uploadedImageUrl= file.$id;
                    }

                    const project = await databases.createRow({ 
                        databaseId: Database_ID,
                        tableId: Project_ID,
                        rowId: ID.unique(),
                        data: {
                            name,
                           
                            imageUrl:uploadedImageUrl,
                            workspaceId,
                         
                        },
                    });

                   

                    return c.json({
                        data: project,
                    });
                }
            
                
            )

            .get("/", sessionMiddleware ,
                zValidator("query" , z.object({workspaceId: z.string()})),

                async(c)=>{

                    const user = c.get("user");
                    const databases = c.get("tablesDB");
                    
                    const {workspaceId} = c.req.valid("query");

                    if(!workspaceId){
                        return c.json({error:"Missing Workspace Id"},400);
                    }

                    const member = await getMember({
                        databases, 
                        workspaceId,
                        userId:user.$id,
                    });

                    if(!member){
                        return c.json({error: "Unauthorized"},401);
                    }

                    const projects = await databases.listRows(
                        Database_ID , 
                        Project_ID,
                        [
                            Query.equal("workspaceId" , workspaceId),
                            Query.orderDesc("$createdAt")
                        ]

                    );

                    return c.json({data:projects});

                }
            )
            .patch("/:projectId",
                    sessionMiddleware , 
                    zValidator("form" , updateProjectSchema),
                    
                    async(c)=>{
                        const databases= c.get("tablesDB");
                        const storage = c.get("storage");
                        const user = c.get("user");
            
                        const {projectId}= c.req.param();
                        const {imageUrl ,name} = c.req.valid("form");

                        const existingProject = await databases.getRow<Project>(
                            Database_ID,
                            Project_ID,
                            projectId
                        );
                        
                        const member= await getMember({databases,workspaceId:existingProject.workspaceId ,   userId:user.$id });
            
                        if(!member ){
                            
                            return c.json({error : "Unauthorized"},401);
                            
                        }
            
                        
                        
                        let uploadedImageUrl: string | undefined;
            
                        if(imageUrl instanceof File){
                            const file = await storage.createFile(
                                Image_Bucket_ID,
                                ID.unique(),
                                imageUrl,
                            );
                           
                            uploadedImageUrl= file.$id;
                        }
                        
            
              
            
                        const project = await databases.updateRow(
                            Database_ID ,
                            Project_ID,
                            projectId ,
                            {
                                name,
                                imageUrl:uploadedImageUrl ?? existingProject.imageUrl,
            
                            }
            
                        );
            
                        return c.json({data:project});
                    }
            
            )
            .delete("/:projectId" , 
                    sessionMiddleware , 
                    
                    async(c)=>{
                        const databases = c.get("tablesDB");
                        const user  = c.get("user");
                        const {projectId} = c.req.param();


                        const existingProject = await databases.getRow<Project>(
                            Database_ID,
                            Project_ID,
                            projectId
                        );

                        const member = await getMember({
                            databases , 
                            workspaceId:existingProject.workspaceId ,
                            userId:user.$id,
                        });
            
                        if(!member  ){
                            return c.json( {error:"Unauthrized" } , 401 )
                            
                        }
            
                        // To do  :Delete member , project
            
                        await databases.deleteRow(Database_ID , Project_ID , projectId);
            
                        return c.json({data:{$id:projectId}});
            
                    }
            )
            .get("/:projectId" ,
                    sessionMiddleware,
                    async (c)=>{

                        const user = c.get("user");
                        const databases = c.get("tablesDB");
                        const {projectId} = c.req.param();

                        const project = await databases.getRow<Project>(
                            Database_ID,
                            Project_ID,
                            projectId
                        );

                        const member = await getMember({
                            databases,
                            workspaceId:project.workspaceId,
                            userId:user.$id
                        });

                        if(!member)return c.json({error:"Unautorized"},401);

                        return c.json({data:project});
                    }
            )
            .get("/:projectId/analytics",
                sessionMiddleware,
                async(c)=>{
                    const user = c.get("user");
                    const databases= c.get("tablesDB");

                    const {projectId} = c.req.param();


                    const project = await databases.getRow<Project>(
                        Database_ID,
                        Project_ID,
                        projectId
                    );

                    const member = await getMember({
                        databases,
                        workspaceId:project.workspaceId,
                        userId:user.$id
                    });

                    if(!member){
                        return c.json({error: "Unauthorized" },401);
                    }

                    const now = new Date();

                    const thisMonthStart = startOfMonth(now);
                    const thisMonthEnd = endOfMonth(now);
                    const lastMonthStart = startOfMonth(subMonths(now,1));
                    const lastMonthEnd = endOfMonth(subMonths(now,1));

                    const thisMonthTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId" , projectId),
                            Query.greaterThanEqual("$createdAt" , thisMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" , thisMonthEnd.toISOString())

                        ]
                    );
                    const lastMonthTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId" , projectId),
                            Query.greaterThanEqual("$createdAt" , lastMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" , lastMonthEnd.toISOString())

                        ]
                    );

                    const taskCount = thisMonthTasks.total;
                    const taskDifference = taskCount - lastMonthTasks.total;

                    const thisMonthAssignedTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.equal("assigneId",member.$id),
                            Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,thisMonthEnd.toISOString() ),

                        ]
                    );
                    const lastMonthAssignedTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.equal("assigneId",member.$id),
                            Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,lastMonthEnd.toISOString() ),

                        ]
                    );


                    const assignedTaskCount = thisMonthAssignedTasks.total;
                    const assignedTaskDifference = assignedTaskCount - lastMonthAssignedTasks.total;

                    const thisMonthIncompleteTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.notEqual("status",TaskStatus.DONE),
                            Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,thisMonthEnd.toISOString() ),

                        ]
                    );
                    const lastMonthIncompleteTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.notEqual("status",TaskStatus.DONE),
                            Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,lastMonthEnd.toISOString() ),

                        ]
                    );

                    const incompleteTaskCount = thisMonthIncompleteTasks.total;
                    const incompleteTaskDiffernce = incompleteTaskCount - lastMonthIncompleteTasks.total;


                    const thisMonthCompleteTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.equal("status",TaskStatus.DONE),
                            Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,thisMonthEnd.toISOString() ),

                        ]
                    );
                    const lastMonthCompleteTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.equal("status",TaskStatus.DONE),
                            Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,lastMonthEnd.toISOString() ),

                        ]
                    );

                    const completeTaskCount = thisMonthCompleteTasks.total;
                    const completeTaskDiffernce = completeTaskCount - lastMonthCompleteTasks.total;
                    
                    
                    const thisMonthOverdueTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.notEqual("status",TaskStatus.DONE),
                            Query.lessThan("dueDate" , now.toISOString()),
                            Query.greaterThanEqual("$createdAt", thisMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,thisMonthEnd.toISOString() ),

                        ]
                    );
                    const lastMonthOverdueTasks = await databases.listRows(
                        Database_ID,
                        Task_ID,

                        [
                            Query.equal("projectId",projectId),
                            Query.notEqual("status",TaskStatus.DONE),
                            Query.lessThan("dueDate" , now.toISOString()),
                            Query.greaterThanEqual("$createdAt", lastMonthStart.toISOString()),
                            Query.lessThanEqual("$createdAt" ,lastMonthEnd.toISOString() ),

                        ]
                    );

                    const overDueTaskCount = thisMonthOverdueTasks.total;
                    const overDueTaskDiffernce = overDueTaskCount - lastMonthOverdueTasks.total;
                    
                    return c.json({
                        data:{
                            taskCount,
                            taskDifference,
                            assignedTaskCount,
                            assignedTaskDifference,
                            completeTaskCount,
                            completeTaskDiffernce,
                            incompleteTaskCount,
                            incompleteTaskDiffernce,
                            overDueTaskCount,
                            overDueTaskDiffernce
                        }
                    });



                }
            )


export default app;
