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
import { useUpdateTask } from "../api/use-update-task";
import { createTaskSchema } from "../schemas";
import { Task, TaskStatus } from "../types";

interface EditTaskFormProps {
    onCancel?: () => void;
    projectOptions: { id: string; name: string; imageUrl: string }[];
    memberOptions: { id: string; name: string }[];
    initialValues:Task;
}

export const EditTaskForm = ({
    onCancel,
    projectOptions,
    memberOptions,
    initialValues
}: EditTaskFormProps) => {
    const { mutate, isPending, error } = useUpdateTask();
    const editTaskSchema = createTaskSchema.omit({ workspaceId: true });

    const form = useForm<z.infer<typeof editTaskSchema>>({
        resolver: zodResolver(editTaskSchema),
        defaultValues: {
            name: initialValues.name,
            status: initialValues.status,
            projectId: initialValues.projectId,
            assigneId: initialValues.assigneId,
            dueDate: new Date(initialValues.dueDate),
            description: initialValues.description ?? "",
        },
    });

    const onSubmit = (values: z.output<typeof editTaskSchema>) => {
        mutate(
            { json: values, param: { taskId: initialValues.$id } },
            {
                onSuccess: () => {
                    form.reset();
                    onCancel?.();
                },
            },
        );
    };

    return (
        <Card className="h-full w-full rounded-lg border-2 border-[#dbe7f5] bg-white">
            <CardHeader className="flex p-7">
                <CardTitle className="text-xl font-bold">Edit a Task</CardTitle>
            </CardHeader>

            <div className="px-7">
                <DottedSeprator />
            </div>

            <CardContent className="p-7">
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
                                                <SelectTrigger>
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
                                                <SelectTrigger>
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
                                                <SelectTrigger>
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
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {error && (
                            <p className="mt-4 text-sm text-destructive">
                                {error.message || "Unable to save changes"}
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
                                className={!onCancel ? "invisible" : undefined}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" size="lg" disabled={isPending}>
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
};
