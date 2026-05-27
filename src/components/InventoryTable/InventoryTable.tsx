import React, { useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
} from '@tanstack/react-table';
import type { CellContext } from '@tanstack/react-table';
import { useDesignerStore } from '../../store/useDesignerStore';
import type { MountedDevice } from '../../types/rack';
import { Input } from '../Input/Input';
import { isValidIPv4, isValidMAC } from '../../utils/validationUtils';
import './InventoryTable.css';

export interface TableRowData extends MountedDevice {
  rackId: string;
  rackName: string;
}

export interface CustomTableMeta {
  updateData: (rowIndex: number, columnId: string, value: string) => void;
  checkDuplicateName: (name: string, instanceId: string) => boolean;
  removeDevice: (rackId: string, instanceId: string) => void;
}

// Componente para celda editable
const EditableCell: React.FC<CellContext<TableRowData, string>> = ({ getValue, row: { index }, column: { id }, table }) => {
  const initialValue = getValue() || '';
  const [value, setValue] = useState(initialValue);
  const [prevInitialValue, setPrevInitialValue] = useState(initialValue);
  const [error, setError] = useState(false);

  // Sincronizar el valor si cambia en el store remotamente de forma síncrona en renderizado (React 19)
  if (initialValue !== prevInitialValue) {
    setValue(initialValue);
    setPrevInitialValue(initialValue);
    setError(false);
  }

  const validate = (val: string) => {
    if (!val) return true; // Permitimos vacío
    
    if (id === 'customName') {
      const isDuplicate = (table.options.meta as CustomTableMeta)?.checkDuplicateName(val, table.getRowModel().rows[index]?.original?.instanceId);
      if (isDuplicate) {
        alert('Ya existe un equipo con ese Nombre Asignado.');
        return false;
      }
    }
    
    if (id === 'ipAddress') return isValidIPv4(val);
    if (id === 'macAddress') return isValidMAC(val);
    return true;
  };

  const onBlur = () => {
    const isValid = validate(value as string);
    if (isValid) {
      setError(false);
      (table.options.meta as CustomTableMeta)?.updateData(index, id, value);
    } else {
      setError(true);
      // No se guarda el valor en el store
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (error) setError(false); // Limpiamos el error visual al editar
  };

  return (
    <input
      value={value as string}
      onChange={onChange}
      onBlur={onBlur}
      className={`table-input ${error ? 'input-error' : ''}`}
      title={error ? 'Formato inválido. Corrige el valor.' : ''}
    />
  );
};

const columnHelper = createColumnHelper<TableRowData>();

export const InventoryTable: React.FC = () => {
  const racks = useDesignerStore((state) => state.racks);
  const updateDeviceInRack = useDesignerStore((state) => state.updateDeviceInRack);
  const removeDeviceFromRack = useDesignerStore((state) => state.removeDeviceFromRack);
  
  const [globalFilter, setGlobalFilter] = useState('');

  // Aplanar todos los dispositivos de todos los racks
  const data: TableRowData[] = React.useMemo(() => {
    return racks.flatMap(rack => 
      rack.devices.map(d => ({ ...d, rackId: rack.id, rackName: rack.name }))
    );
  }, [racks]);

  const columns = React.useMemo(() => [
    columnHelper.accessor('rackName', {
      header: 'Rack',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('startUnit', {
      header: 'Posición',
      cell: info => `U${info.getValue()}`,
    }),
    columnHelper.accessor('name', {
      header: 'Modelo/Tipo',
      cell: info => info.getValue(),
    }),
    columnHelper.accessor('customName', {
      header: 'Nombre del Equipo',
      cell: EditableCell,
    }),
    columnHelper.accessor('ipAddress', {
      header: 'Dirección IP',
      cell: EditableCell,
    }),
    columnHelper.accessor('macAddress', {
      header: 'Dirección MAC',
      cell: EditableCell,
    }),
    columnHelper.accessor('brand', {
      header: 'Marca',
      cell: EditableCell,
    }),
    columnHelper.accessor('serialNumber', {
      header: 'Número de Serie',
      cell: EditableCell,
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Acciones',
      cell: ({ row, table }) => {
        const handleRemove = () => {
          if (window.confirm('¿Seguro que deseas quitar este equipo del rack? ADVERTENCIA: Se perderán todas las conexiones creadas hacia él.')) {
            (table.options.meta as CustomTableMeta)?.removeDevice(row.original.rackId, row.original.instanceId);
          }
        };
        return (
          <button 
            onClick={handleRemove}
            style={{
              background: 'rgba(239, 68, 68, 0.8)',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '0.2rem 0.6rem',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 'bold'
            }}
            title="Quitar equipo y sus conexiones"
          >
            Quitar
          </button>
        );
      }
    }),
  ], []);

  const table = useReactTable({
    data,
    columns,
    state: {
      globalFilter,
    },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    meta: {
      updateData: (rowIndex: number, columnId: string, value: string) => {
        const row = data[rowIndex];
        if (row) {
          const updatedDevice = { ...row, [columnId]: value };
          // Quitar props extrañas inyectadas para la vista plana antes de enviarlo al store
          const cleanDevice = { ...updatedDevice };
          delete (cleanDevice as Partial<TableRowData>).rackId;
          delete (cleanDevice as Partial<TableRowData>).rackName;
          updateDeviceInRack(row.rackId, cleanDevice as MountedDevice);
        }
      },
      checkDuplicateName: (name: string, instanceId: string) => {
        return racks.some(r => r.devices.some(d => d.customName?.toLowerCase() === name.trim().toLowerCase() && d.instanceId !== instanceId));
      },
      removeDevice: (rackId: string, instanceId: string) => {
        removeDeviceFromRack(rackId, instanceId);
      }
    },
  });

  return (
    <div className="inventory-container">
      <div className="inventory-header" style={{ padding: '0.35rem 1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'var(--bg-base)' }}>
        <Input 
          placeholder="🔍 Buscar equipo, IP, MAC..." 
          value={globalFilter ?? ''}
          onChange={e => setGlobalFilter(e.target.value)}
          className="inventory-search"
          style={{ width: '250px', margin: 0 }}
        />
      </div>
      <div className="table-wrapper">
        <table className="inventory-table">
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map(row => (
              <tr key={row.id}>
                {row.getVisibleCells().map(cell => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No hay equipos instalados en el centro de datos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
