import { useState, useEffect} from 'react';
import { listLeads } from '../api/leads.ts';
import {useNavigate} from 'react-router';
import type {Lead, LeadStatusFilter} from '../types/Lead';
import { LeadFilter } from '../components/Filtro';
import styles from '../styles/Listar.module.css'

export function Listar() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [shownPage, setShownPage] = useState(1);
  const [shownFilter,setShownFilter] = useState<LeadStatusFilter | null>(null)
  const [attempt, setAttempt] = useState(0);
  const navigate = useNavigate();
  const [filterStatus,setFilterStatus] = useState<LeadStatusFilter>('Todos');
  useEffect(() => {
    setCarregando(true);
    setErro(null);
    const controller = new AbortController();
    listLeads(page, 10,controller.signal,filterStatus)
      .then((data) => {
        setLeads(data.items); 
        setTotalPages(data.totalPages);
        setShownPage(page);
        setShownFilter(filterStatus);
      })
      .catch((error: Error) => {
        if (controller.signal.aborted)return;
        console.error('Erro ao listar leads :', error);
        setErro(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted){
        setCarregando(false);
        }
      });
      return () => controller.abort();
  }, [page,attempt,filterStatus]);
const handleNextPage = (newPage: number) => {
    setPage(newPage);
    setAttempt((prev) => prev + 1);
};
const handleStatusChange = (NovoStatus: LeadStatusFilter) => {
setFilterStatus(NovoStatus);
setPage(1);
setAttempt((prev)=>prev+1);
};
const visibleLeads = shownFilter === filterStatus ? leads : [];
  return (
    <div className={styles.container}>
      <button
        onClick={() => navigate('/leads/criar')}
        className={styles.backButton}
      >
        Criar Leads →
      </button>

      <h1 className={styles.title}>Leads🐇</h1>

      <LeadFilter
        status={filterStatus}
        onStatusChange={handleStatusChange}
      />

      {erro && <p style={{ color: '#ff6b6b', marginTop: '12px' }}>Erro: {erro}</p>}

      {carregando ? <p style={{ marginTop: '12px' }}>Carregando próxima página...</p> : null}

      <table className={styles.table}>
        <thead>
          <tr>
            <th>Nome</th>
            <th>E-mail</th>
            <th>Telefone</th>
            <th>Origem</th>
            <th>Status</th>
            <th>Criado em</th>
          </tr>
        </thead>
        <tbody>
          {visibleLeads.map((lead) => (
            <tr key={lead.id}>
              <td>{lead.nome}</td>
              <td>{lead.email}</td>
              <td>{lead.telefone}</td>
              <td>{lead.origem}</td>
              <td>{lead.status}</td>
              <td>{new Date(lead.criadoEm).toLocaleDateString('pt-BR')}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <button
          className={styles.button}
          disabled={shownPage <= 1}
          onClick={() => handleNextPage(shownPage - 1)}
        >
          Anterior
        </button>

        <span style={{ margin: '0 1rem' }}>
          Página {shownPage} de {totalPages}
        </span>

        <button
          className={styles.button}
          disabled={shownPage >= totalPages}
          onClick={() => handleNextPage(shownPage + 1)}
        >
          Próxima
        </button>

        {erro ? (
          <span style={{ marginLeft: '1rem' }}>
            <button
              className={styles.button}
              onClick={() => handleNextPage(page)}
            >
              Tentar Novamente
            </button>
          </span>
        ) : null}
      </div>
    </div>
  );
}