export const LEAD_STATUS = {
    NOVO: 'Novo',
    EM_CONTATO: 'Em contato',
    CONVERTIDO: 'Convertido'
} as const;
export const LEAD_ORIGINS = {
    SITE: 'Site',
    INDICACAO: 'Indicação',
    EVENTO: 'Evento'
} as const;
export interface Lead {
    id: string;
    nome: string;
    email: string;
    telefone: string;
    origem: typeof LEAD_ORIGINS[keyof typeof LEAD_ORIGINS];
    status: typeof LEAD_STATUS[keyof typeof LEAD_STATUS];
    criadoEm: string;
}
export interface LeadUser{
    data:Lead;
}
export interface ErroApi {
    error:
    {
    code: string, 
    message: string
}};
export interface LeadPage {
    data:
    {
    items: Lead[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    }
}
export type LeadStatus = (typeof LEAD_STATUS)[keyof typeof LEAD_STATUS]
export type LeadStatusFilter = LeadStatus | 'Todos'