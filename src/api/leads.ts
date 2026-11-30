import type { LeadUser, LeadPage, LeadStatusFilter, Lead } from "../types/Lead";
async function request<T>(url: string, options?:RequestInit): Promise<T>{
    let response: Response;
    try{
        response = await fetch (url,options);
    } catch(error){
        if(error instanceof DOMException && error.name === 'AbortError'){
            throw error;
        }
        throw new Error ("Não foi possível acessar o servidor.");
    }
    if (!response.ok){
        const errorBody = await response.json().catch(() => ({error:{code: String(response.status), message: response.statusText || "Erro desconhecido."}}));
        throw new Error (errorBody?.error?.message || 'Erro desconhecido.')
    }
    return response.json();
}
export async function listLeads(page: number = 1, limit: number = 10, signal?:AbortSignal, status?: LeadStatusFilter): Promise<LeadPage['data']> {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (status && status !=='Todos'){
        params.append('status',status);
    }
    const response = await request<LeadPage>(`http://localhost:3001/leads?${params.toString()}`,{signal})
    const data: LeadPage = response ;
    return data.data;
}
export async function createLead(payload: Omit<Lead, 'id' | 'criadoEm' | 'status'>) : Promise<LeadUser['data']> {
const response = await request<LeadUser>('http://localhost:3001/leads', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    })
    const createdLead: LeadUser = response;
    return createdLead.data;
}