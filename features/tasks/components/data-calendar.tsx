import {PopulatedTask} from '../types';

import { CalendarIcon , ChevronRightIcon , ChevronLeftIcon } from 'lucide-react';

import {useState} from "react";
import { EventCard } from './event-card';
import {
    format , 
    getDay,
    parse,
    startOfWeek,
    addMonths,
    subMonths
} from "date-fns";

import {Calendar , dateFnsLocalizer } from "react-big-calendar";
import { enUS } from 'date-fns/locale';
import { Button } from '@/components/ui/button';


// @ts-ignore The package stylesheet has no TypeScript declaration.
import "react-big-calendar/lib/css/react-big-calendar.css";
// @ts-ignore The stylesheet is handled by the bundler and has no TypeScript declaration.
import "./data-calendar.css";




interface CustomToolbarProps{
    date:Date,
    onNavigate:(action: "PREV" | "NEXT" | "TODAY") =>void
}

const CustomToolbar = ({date , onNavigate}:CustomToolbarProps)=>{

    return(
        <div className='mb-2 flex w-full items-center justify-center gap-x-2 lg:w-auto lg:justify-start'>
            <Button onClick= {()=>onNavigate("PREV")} variant="secondary" size="icon" className='flex items-center rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90 hover:text-white'>
                <ChevronLeftIcon/>
            </Button>
            <div className='flex h-9 w-full items-center justify-center rounded-lg border border-[#d9d5f2] bg-white/80 px-3 py-2 lg:w-auto'>
                <CalendarIcon className='mr-2 size-4 text-[#493793]'/>
                <p className='text-sm font-medium text-[#686f97]'>{format(date , "MMMM yyyy")}</p>
            </div>
            <Button onClick= {()=>onNavigate("NEXT")} variant="secondary" size="icon" className='flex items-center rounded-lg bg-[#493793] text-white hover:bg-[#493793]/90 hover:text-white'>
                <ChevronRightIcon/>
            </Button>


        </div>
    )
}


interface DataCalendarProps {
    data:PopulatedTask[],
};
const locales = {
    "en-US":enUS
}

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales
});


export const DataCalendar = ( {data}:DataCalendarProps )=>{

    const [value , setValue] = useState(

        data.length> 1 ? new Date(data[0].dueDate) : new Date()

    );

    const events = data.map((task)=> ({

        start:new Date(task.dueDate),
        end:new Date(task.dueDate),
        title:task.name,
        project:task.project,
        assignee:task.assignee,
        status:task.status,
        id:task.$id
    }));

    const handleNavigate = (action: "PREV" | "NEXT" | "TODAY") =>{

        if(action === "PREV"){
            setValue(subMonths(value , 1));
        } 
        else if(action === "NEXT"){
            setValue(addMonths(value  , 1));
        }
        else if(action === "TODAY"){

            setValue(new Date());
        }
    };

    return (

        <Calendar

            localizer={localizer}
            date= {value}
            events={events}
            views={["month"]}
            defaultDate={"month"}
            toolbar
            showAllEvents
            className="h-full"
            max={new Date(new Date().setFullYear(new Date().getFullYear()+1))}
            formats={{
                weekdayFormat:(date , culture , localizer)=> localizer?.format(date , "EEE" , culture)??""
            }}

            components={{
                
                eventWrapper:({event}) =>{

                    if(!event.project)return null;
                    return (
                        <EventCard
                            id={event.id}
                            title={event.title}
                            assignee={event.assignee}
                            project={event.project  }
                            status={event.status}
                        />
                    )
                },
                toolbar:()=>(
                    <CustomToolbar date={value} onNavigate= {handleNavigate}/>
                )

            }}
           



        />

    )

}