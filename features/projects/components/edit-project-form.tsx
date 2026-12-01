"use client";
import {useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProjectSchema } from "../schemas"; 
import {z} from "zod";
import {Card , CardContent , CardHeader ,CardTitle } from "@/components/ui/card";
import {Form , FormControl , FormField , FormMessage , FormLabel , FormItem   } from "@/components/ui/form";
import {DottedSeprator} from '@/components/dotted-seprator';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useUpdateProject } from "../api/use-update-project";
import { useRef } from "react";
import {Avatar , AvatarFallback , AvatarImage} from "@/components/ui/avatar";
import { AlertTriangle, ImageIcon, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

import {Project } from "@/app/(dashboard)/workspaces/[workspaceId]/projects/types";

import { ArrowLeftIcon } from "lucide-react";


import { useConfirm } from "@/hooks/use-confirm";


import { useDeleteProject } from "../api/use-delete-project";

interface EditProjectFormProps {
    onCancle?:() =>void;
    initialValues:Pick<Project, "$id" | "name" | "imageUrl" | "workspaceId">;
};

export const EditProjecteForm = ({onCancle , initialValues}:EditProjectFormProps)=>{
    const {mutate ,isPending, error} = useUpdateProject();

     const {mutate:deleteProject , isPending:isDeletingProject}= useDeleteProject();
   
    const inputRef = useRef<HTMLInputElement>(null);

    const [DeleteDialog , confirmDelete]   = useConfirm(
        "Delete Project",
        "This action cannot be undone",
        "destructive"

    );
    // const [ResetDialog , confirmReset]   = useConfirm(
    //     "Reset Invite link",
    //     "This will invalidate the current invite code",
    //     "destructive"

    // );

    // console.log(initialValues.name);
    // console.log(initialValues.imageUrl);
    
    const form = useForm<z.infer<typeof updateProjectSchema>>({
        resolver:zodResolver(updateProjectSchema),
        defaultValues:{
            name:initialValues.name,
            imageUrl:initialValues.imageUrl ?? "",


        },

    });
    const handleDelete = async() =>{

       

        const ok = await confirmDelete();
        
        if(!ok){
            return;
        }

        deleteProject({
            param:{projectId:initialValues.$id}
        },{
            onSuccess:()=>{
               window.location.href=   `/workspaces/${initialValues.workspaceId}` ;
            }
        })
    }
    
    const router= useRouter();
    const onSubmit = (values:z.infer<typeof updateProjectSchema>)=>{
        const  finalValues= {...values , 
            image: values.imageUrl instanceof File ? values.imageUrl : "",
        };
        mutate({form:finalValues , param:{projectId:initialValues.$id , }},{
            
        });
    };
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) =>{
        const file = e.target.files?.[0];
        if(file){
            form.setValue("imageUrl", file);
        }
    }

    
    return (
        <div className="mx-auto w-full max-w-6xl px-2 py-4">
            <DeleteDialog/>
           
            <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
            <Card className="w-full rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-indigo-50/60 to-violet-50/60 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center gap-x-4 space-y-0 p-5">
                    <Button size="sm" variant="secondary" onClick={onCancle ? onCancle: ()=> router.push(`/workspaces/${initialValues.workspaceId}/projects/${initialValues.$id}`) }>
                        <ArrowLeftIcon  className="size-4 mr-2"/>
                        Back
                    </Button>
                    
                    <CardTitle >
                    {initialValues.name}
                    </CardTitle>
                    
                </CardHeader>

                <div className="px-5">
                    <DottedSeprator/>
                </div>
                <CardContent className="p-5">
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <div className="flex flex-col gap-y-4 ">
                                <FormField control={form.control}
                                name="name"
                                render={({field})=>(
                                    <FormItem>
                                        <FormLabel>
                                            Project Name
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                            {...field}
                                            placeholder="Enter Project Name"
                                            className="border-[#d9d5f2] bg-white/90 focus-visible:ring-[#493793]"
                                            />
                                        </FormControl>
                                        <FormMessage/>
                                    </FormItem>
                                )}>
                                    
                                </FormField>
                                {error && (
                                    <p className="text-sm text-destructive">
                                        {error.message || "Unable to create workspace"}
                                    </p>
                                )}

                                <FormField 
                                control={form.control}
                                name="imageUrl"
                                render={({field})=>(

                                    <div className="flex flex-col gap-y-2">
                                        <div className="flex items-center gap-x-5">
                                            {field.value ? (
                                                <Avatar className="size-[72px] rounded-md">
                                                    <AvatarImage
                                                        alt="Logo"
                                                        className="object-cover"
                                                        src={field.value instanceof File
                                                            ? URL.createObjectURL(field.value)
                                                            : `${process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT}/storage/buckets/${process.env.NEXT_PUBLIC_APPWRITE_IMAGES_BUCKET_ID}/files/${field.value}/view?project=${process.env.NEXT_PUBLIC_APPWRITE_PROJECT}`}
                                                    />
                                                    <AvatarFallback>
                                                        <ImageIcon className="size-[36px] text-neutral-400"/>
                                                    </AvatarFallback>
                                                </Avatar>
                                            ):(
                                                <Avatar className="size-[72px] ">
                                                    <AvatarFallback>
                                                        <ImageIcon className="size-[36px] text-neutral-400"/>
                                                    </AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div className="flex flex-col ">
                                                <p className="text-sm font-semibold text-slate-800">Project Icon</p>
                                                <p className="text-sm text-[#686f97]">JPG, PNG, SVG, or JPEG (max 1 MB)</p>
                                                <input
                                                type="file"
                                                className="hidden"
                                                accept=".jpg , .png , .jpeg , .svg"
                                                ref={inputRef}
                                                disabled={isPending}
                                                onChange={handleImageChange}
                                                />

                                                <Button className="mt-2 w-fit rounded-lg border-[#d9d5f2] text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
                                                type="button"
                                                disabled={isPending}
                                                variant="outline"
                                                size="sm"
                                                onClick={()=>inputRef.current?.click()}
                                                >
                                                    Upload Image
                                                </Button>

                                                
                                            </div>
                                        </div>
                                    </div>
                                )}
                                />

                            </div>
                            <DottedSeprator className="py-7"/>
                            <div className="flex  items-center justify-between">
                                <Button
                                type="button"
                                size="lg"
                                variant="secondary"
                                onClick={onCancle}
                                disabled={isPending}
                                className={cn(!onCancle && "invisible")}
                                >
                                    Cancel
                                </Button>
                                <Button
                                type="submit"
                                size="lg"
                                disabled={isPending}
                                className="rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90"
                                >
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    </Form>
                </CardContent>

            </Card>
            <Card className="rounded-2xl border border-rose-200 bg-gradient-to-br from-white via-rose-50/70 to-red-50/90 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-lg hover:shadow-rose-100">
                <CardContent className="p-5">
                    <div className="flex flex-col ">
                        <div className="flex items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                                <AlertTriangle className="size-4"/>
                            </span>
                            <h3 className="font-bold text-rose-800">Danger Zone</h3>
                        </div>
                        <p className="mt-2 text-sm text-[#686f97]">Deleting a Project is irreversible and we will remove all associated data</p>
                        <Button className="mt-5 ml-auto w-fit rounded-lg from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700" size="sm" variant="destructive" type="button" disabled={isPending}
                        onClick={handleDelete}
                        >
                            <Trash2 className="mr-2 size-4"/>
                            Delete Project
                        </Button>
                    </div>

                </CardContent>
            </Card>
        </div>
        </div>
    )
};