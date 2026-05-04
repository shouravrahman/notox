"use client";

import { WidgetLayer } from "@/types/canvas";
import { Table as TableIcon, Plus, Search, Filter, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useCallback } from "react";

interface TableWidgetProps {
  id: string;
  layer: WidgetLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  onDataChange: (id: string, data: any) => void;
  selectionColor?: string;
}

export const TableWidget = ({
  id,
  layer,
  onPointerDown,
  onDataChange,
  selectionColor,
}: TableWidgetProps) => {
  const { x, y, width, height, data } = layer;

  const headers = data?.headers || ["Title", "Description", "Status", "Assignee"];
  const rows = data?.rows || [["Initial task", "Review the plan", "Todo", "Admin"]];

  const updateHeader = useCallback((index: number, value: string) => {
    const nextHeaders = [...headers];
    nextHeaders[index] = value;
    onDataChange(id, { ...data, headers: nextHeaders, rows });
  }, [headers, rows, onDataChange, id, data]);

  const updateCell = useCallback((rowIndex: number, colIndex: number, value: string) => {
    const nextRows = rows.map((r: string[], i: number) => 
      i === rowIndex ? r.map((c: string, j: number) => j === colIndex ? value : c) : r
    );
    onDataChange(id, { ...data, headers, rows: nextRows });
  }, [headers, rows, onDataChange, id, data]);

  const addRow = useCallback(() => {
    const nextRows = [...rows, new Array(headers.length).fill("")];
    onDataChange(id, { ...data, headers, rows: nextRows });
  }, [headers, rows, onDataChange, id, data]);

  const addColumn = useCallback(() => {
    const nextHeaders = [...headers, "New Column"];
    const nextRows = rows.map((r: string[]) => [...r, ""]);
    onDataChange(id, { ...data, headers: nextHeaders, rows: nextRows });
  }, [headers, rows, onDataChange, id, data]);

  const removeRow = useCallback((index: number) => {
    if (rows.length <= 1) return;
    const nextRows = rows.filter((_: any, i: number) => i !== index);
    onDataChange(id, { ...data, headers, rows: nextRows });
  }, [headers, rows, onDataChange, id, data]);

  return (
    <foreignObject
      x={x}
      y={y}
      width={width}
      height={height}
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        outline: selectionColor ? `2px solid ${selectionColor}` : "none",
        overflow: "visible",
      }}
    >
      <div 
        className="w-full h-full bg-white rounded-2xl shadow-xl flex flex-col border border-black/10 overflow-hidden select-none pointer-events-auto"
        style={{ width, height }}
      >
        {/* Header Toolbar */}
        <div className="h-10 bg-[#f9fafb] border-b flex items-center justify-between px-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 p-1 px-2 rounded-md bg-white border shadow-sm">
                <TableIcon className="size-3 text-green-600" />
                <span className="text-[10px] font-bold">Table view</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
             <Button variant="ghost" size="icon" className="size-7" onClick={addColumn} title="Add Column"><Plus className="size-3.5" /></Button>
             <Button variant="ghost" size="icon" className="size-7"><Search className="size-3.5" /></Button>
             <Button variant="ghost" size="icon" className="size-7"><Download className="size-3.5" /></Button>
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-[11px]">
            <thead className="sticky top-0 bg-white border-b z-10 font-sans">
              <tr>
                <th className="w-8 border-r bg-[#f9fafb]"></th>
                {headers.map((h: string, i: number) => (
                  <th key={i} className="px-4 py-2 text-left font-bold text-slate-700 border-r last:border-r-0 min-w-[120px]">
                    <input 
                       className="w-full bg-transparent border-none focus:ring-0 p-0 font-bold"
                       defaultValue={h}
                       onBlur={(e) => updateHeader(i, e.target.value)}
                       onPointerDown={(e) => e.stopPropagation()}
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row: string[], rowIndex: number) => (
                <tr key={rowIndex} className="border-b last:border-b-0 hover:bg-slate-50/50 transition group/row">
                  <td className="text-center text-slate-300 font-mono scale-90 border-r bg-[#f9fafb] relative">
                    <span className="group-hover/row:opacity-0 transition">{rowIndex + 1}</span>
                    <button 
                      onClick={() => removeRow(rowIndex)}
                      className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/row:opacity-100 text-red-400 hover:text-red-600 transition bg-[#f9fafb]"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </td>
                  {row.map((cell: string, colIndex: number) => (
                    <td key={colIndex} className="px-4 py-3 border-r last:border-r-0">
                       <input 
                         className="w-full bg-transparent border-none focus:ring-0 p-0 text-slate-600"
                         defaultValue={cell}
                         onBlur={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                         onPointerDown={(e) => e.stopPropagation()}
                         placeholder="..."
                       />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="h-10 border-t bg-[#f9fafb] flex items-center px-4 shrink-0">
           <Button 
             variant="ghost" 
             size="sm" 
             className="h-7 text-[10px] gap-1.5 hover:bg-white border hover:shadow-sm font-bold"
             onClick={addRow}
           >
              <Plus className="size-3" /> Add Row
           </Button>
        </div>
      </div>
    </foreignObject>
  );
};

