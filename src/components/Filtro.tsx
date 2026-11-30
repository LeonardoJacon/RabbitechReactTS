import { type LeadStatusFilter, LEAD_STATUS} from "../types/Lead";
interface LeadFilterProps {
    status: LeadStatusFilter,
    onStatusChange: (novoStatus: LeadStatusFilter) => void;
}
export function LeadFilter ({status, onStatusChange} : LeadFilterProps){
    const allOptions: {value: LeadStatusFilter, label:string}[] = [
        {value: 'Todos', label: 'Todos'},...Object.values(LEAD_STATUS).map((v) =>({
            value:v,label:v
        })),
    ];
    return (
        <>
        <label htmlFor="filtro-status">Filtros: </label>
        <select id = 'filtro-status' value ={status} onChange={(e) => onStatusChange(e.target.value as LeadStatusFilter)}>
        {(allOptions).map((opcao) => (
        <option key = {opcao.value} value={opcao.value}>{opcao.value}</option>))}   
        </select>
        </>
    );
}