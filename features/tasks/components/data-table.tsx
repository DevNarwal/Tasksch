"use client"
import * as React from "react";

import {  ColumnDef,
  SortingState ,
  flexRender , 
  useReactTable , 
  ColumnFiltersState,
  getPaginationRowModel ,
  getSortedRowModel,
  getCoreRowModel , 
  getFilteredRowModel
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input";

interface DataTableProps<TData , TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTable<TData ,TValue>({
  columns,
  data,
}: DataTableProps<TData,TValue>) {

  const [sorting ,setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const table = useReactTable({
    
    data,
    columns,
    getCoreRowModel:getCoreRowModel(),
    getPaginationRowModel:getPaginationRowModel(),
    onSortingChange:setSorting,
    getSortedRowModel:getSortedRowModel(),
    onColumnFiltersChange:setColumnFilters,
    getFilteredRowModel:getFilteredRowModel(),

    state:{
      sorting,
      columnFilters,
    }
  });


  
  return (

    <div >

      <div className="flex items-center py-4">
        <Input placeholder="Filter tasks"
               value={(table.getColumn("name")?.getFilterValue() as string )?? ""}
               onChange={(event)=>table.getColumn("name")?.setFilterValue(event.target.value)}
               className="max-w-sm border-[#d9d5f2] bg-white/90 focus-visible:ring-[#493793]"
        />

       
      </div>
       
      <div className="overflow-hidden rounded-xl border border-[#d9d5f2] bg-white/85">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                      )
                        
                      }
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell , cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          className="border-[#d9d5f2] text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="border-[#d9d5f2] text-[#493793] hover:bg-violet-50 hover:text-[#493793]"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    
  

    </div>
  )
}