"use client";
import {useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {createWorkspacesSchema} from "../schemas";
import {z} from "zod";
import {Card , CardContent , CardHeader ,CardTitle } from "@/components/ui/card";
import {Form , FormControl , FormField , FormMessage , FormLabel , FormItem   } from "@/components/ui/form";
import {DottedSeprator} from '@/components/dotted-seprator';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useCreateWorkspace } from "../api/use-create-workspace";
import { useRef } from "react";
import Image from "next/image";
import {Avatar , AvatarFallback , AvatarImage} from "@/components/ui/avatar";
import { Building2, ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";


interface CreateWorkspacesFormProps {
    onCancle?:() =>void;
};

export const CreateWorkspaceForm = ({onCancle}:CreateWorkspacesFormProps)=>{
    const {mutate ,isPending, error} = useCreateWorkspace();

    const inputRef = useRef<HTMLInputElement>(null);
    
    const form = useForm<z.infer<typeof createWorkspacesSchema>>({
        resolver:zodResolver(createWorkspacesSchema),
        defaultValues:{
            name:"",

        },

    });
    const router= useRouter();
    const onSubmit = (values:z.infer<typeof createWorkspacesSchema>)=>{
        const  finalValues= {...values , 
            image: values.imageUrl instanceof File ? values.imageUrl : "",
        };
        mutate({form:finalValues},{
            onSuccess:({data})=>{
                form.reset();
                router.push(`/workspaces/${data.$id}`)
                
            }
        });
    };
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) =>{
        const file = e.target.files?.[0];
        if(file){
            form.setValue("imageUrl", file);
        }
    }

    return (
        
        <Card className="h-full max-h-[85vh] w-full overflow-y-auto rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-indigo-50/70 to-violet-50/80 shadow-xl">
            <CardHeader className="flex p-6 pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-[#493793]">
                        <Building2 className="size-5"/>
                    </span>
                    Create a Workspace
                </CardTitle>
            </CardHeader>

            <div className="px-6">
                <DottedSeprator />
            </div>
            <CardContent className="p-6 pt-5">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="flex flex-col gap-y-4 ">
                            <FormField control={form.control}
                            name="name"
                            render={({field})=>(
                                <FormItem>
                                    <FormLabel>Workspace Name</FormLabel>
                                    <FormControl>
                                        <Input
                                        {...field}
                                        placeholder="Enter Workspace Name"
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
                                            <div className="size-[72px] relative rounded-md overflow-hidden">
                                                <Image
                                                alt="Logo"
                                                fill
                                                className="object-cover"
                                                src={field.value instanceof File ? URL.createObjectURL(field.value) : ""}
                                                />
                                            </div>
                                        ):(
                                            <Avatar className="size-[72px] rounded-2xl bg-violet-100">
                                                <AvatarFallback className="rounded-2xl bg-violet-100">
                                                    <ImageIcon className="size-[36px] text-[#686f97]"/>
                                                </AvatarFallback>
                                            </Avatar>
                                        )}
                                        <div className="flex flex-col ">
                                            <p className="text-sm font-semibold text-slate-800">Workspace Icon</p>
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
                            className={cn("rounded-lg border-[#d9d5f2] bg-white/80 text-slate-600 hover:bg-violet-50", !onCancle && "invisible")}
                            >
                                Cancel
                            </Button>
                            <Button
                            type="submit"
                            size="lg"
                            disabled={isPending}
                            className="rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90"
                            >
                                Create Workspace
                            </Button>
                         </div>
                    </form>
                </Form>
            </CardContent>

        </Card>
    )
};