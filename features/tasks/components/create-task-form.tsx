"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DottedSeprator } from "@/components/dotted-seprator";
import { useWorkspaceId } from "@/features/workspaces/components/hooks/use-workspace-id";
import { useCreateTask } from "../api/use-create-task";
import { createTaskSchema } from "../schemas";
import { TaskStatus } from "../types";
import { ClipboardList } from "lucide-react";

interface CreateTaskFormProps {
    onCancel?: () => void;
    projectOptions: { id: string; name: string; imageUrl: string }[];
    memberOptions: { id: string; name: string }[];
}

export const CreateTaskForm = ({
    onCancel,
    projectOptions,
    memberOptions,
}: CreateTaskFormProps) => {
    const workspaceId = useWorkspaceId();
    const { mutate, isPending, error } = useCreateTask();
    const today = new Date();

    const form = useForm<z.infer<typeof createTaskSchema>>({
        resolver: zodResolver(createTaskSchema),
        defaultValues: {
            name: "",
            status: TaskStatus.TODO,
            workspaceId,
            projectId: "",
            dueDate: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
            assigneId: "",
            description: "",
        },
    });

    const onSubmit = (values: z.output<typeof createTaskSchema>) => {
        mutate(
            { json: values },
            {
                onSuccess: () => {
                    form.reset();
                    onCancel?.();
                },
            },
        );
    };

    return (
        <Card className="h-full max-h-[85vh] w-full overflow-y-auto rounded-2xl border border-[#dedaf3] bg-gradient-to-br from-white via-indigo-50/70 to-violet-50/80 shadow-xl">
            <CardHeader className="flex p-6 pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-violet-100 text-[#493793]">
                        <ClipboardList className="size-5"/>
                    </span>
                    Create a Task
                </CardTitle>
            </CardHeader>

            <div className="px-6">
                <DottedSeprator />
            </div>

            <CardContent className="p-6 pt-5">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="flex flex-col gap-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Task Name</FormLabel>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Enter task name"
                                                disabled={isPending}
                                                className="border-[#d9d5f2] bg-white/90 focus-visible:ring-[#493793]"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="status"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Status</FormLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={isPending}
                                        >
                                            <FormControl>
                                                <SelectTrigger className="border-[#d9d5f2] bg-white/90 focus:ring-[#493793]">
                                                    <SelectValue className="text-neutral-500" placeholder="Select a status" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="z-[100] text-neutral-700">
                                                {Object.values(TaskStatus).map((status) => (
                                                    <SelectItem key={status} value={status}>
                                                        {status.replace(/_/g, " ")}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="projectId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Project</FormLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={isPending}
                                        >
                                            <FormControl>
                                                <SelectTrigger className="border-[#d9d5f2] bg-white/90 focus:ring-[#493793]">
                                                    <SelectValue placeholder="Select a project" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="z-[100]">
                                                {projectOptions.map((project) => (
                                                    <SelectItem key={project.id} value={project.id}>
                                                        {project.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="assigneId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Assignee</FormLabel>
                                        <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            disabled={isPending}
                                        >
                                            <FormControl>
                                                <SelectTrigger className="border-[#d9d5f2] bg-white/90 focus:ring-[#493793]">
                                                    <SelectValue placeholder="Select an assignee" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent className="z-[100]">
                                                {memberOptions.map((member) => (
                                                    <SelectItem key={member.id} value={member.id}>
                                                        {member.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="dueDate"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Due Date</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="date"
                                                value={
                                                    field.value
                                                        ? [
                                                              field.value.getFullYear(),
                                                              String(field.value.getMonth() + 1).padStart(2, "0"),
                                                              String(field.value.getDate()).padStart(2, "0"),
                                                          ].join("-")
                                                        : ""
                                                }
                                                onChange={(event) => {
                                                    const [year, month, day] = event.target.value
                                                        .split("-")
                                                        .map(Number);
                                                    field.onChange(
                                                        event.target.value
                                                            ? new Date(year, month - 1, day)
                                                            : undefined,
                                                    );
                                                }}
                                                disabled={isPending}
                                                className="border-[#d9d5f2] bg-white/90 focus-visible:ring-[#493793]"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {error && (
                            <p className="mt-4 text-sm text-destructive">
                                {error.message || "Unable to create task"}
                            </p>
                        )}

                        <DottedSeprator className="py-7" />
                        <div className="flex items-center justify-between">
                            <Button
                                type="button"
                                size="lg"
                                variant="secondary"
                                onClick={onCancel}
                                disabled={isPending}
                                className={!onCancel ? "invisible" : "rounded-lg border-[#d9d5f2] bg-white/80 text-slate-600 hover:bg-violet-50"}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" size="lg" disabled={isPending} className="rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90">
                                Create Task
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};
