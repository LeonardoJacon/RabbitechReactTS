    import type {Lead} from '../types/Lead';
    import {LEAD_ORIGINS} from '../types/Lead';
    import { useCallback, useState } from 'react';
    import { useNavigate } from 'react-router'
    import { Toast } from '../components/Toast'
    import { createLead } from '../api/leads.ts'
    import styles from  '../styles/Cadastrar.module.css'
    type CampoTexto = 'nome' | 'email' | 'telefone'; // Campos de texto do formulário
    const telefoneformat = (v: string) => {
    return v
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4,5})(\d{4})$/, '$1-$2');
    };
    const validations: Record<CampoTexto, (v: string) => string> = { // Adicionando validações para os campos do formulário
        nome: (v) =>{ 
        const nome = v.trim();
        if (nome.length < 3) {
            return 'Nome inválido. Deve conter ao menos 3 caracteres.';
        }
        return '';
        },
        email: (v) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(v)) {
            return 'E-mail inválido.';
        }
        return '';
        },
        telefone: (v) => {
        const telefoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
        if (!telefoneRegex.test(v)) {
            return 'Telefone inválido.';
        }
        return '';
        }
    };
    export function Cadastrar() {
        const navigate = useNavigate();
        type LeadOrigin = Lead['origem']; // Tipo para a origem do lead
        type LeadForm = Omit<Lead, 'id' | 'criadoEm' | 'status' | 'origem'> & {
            origem: LeadOrigin | '';
        }; // Tipo para o formulário de lead 
        const empty: LeadForm = {
            nome: '',
            email: '',
            telefone: '',
            origem: ''
        }; // Estado inicial do formulário 
        const [form,setForm] = useState<LeadForm>(empty);
        const [errors, setErrors] = useState<Partial<Record<CampoTexto, string>>>({});
        const [touched, setTouched] = useState<Partial<Record<CampoTexto, boolean>>>({});
        const [toast,setToast] = useState<{msg: string, type:boolean} | null>(null);
        const [isSubmitting, setIsSubmitting] = useState(false);
        const handleOnCloseToast = useCallback(() => {
            setToast(null);
        },[]);  
        const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => { // Função para lidar com mudanças nos campos do formulário
            const value = e.target.value;
            const formattedValue = field === 'telefone' ? telefoneformat(value) : value
            setForm((prev) => ({...prev, [field]: formattedValue}));
            if (touched[field as keyof typeof touched]) {
                const error = validations[field as CampoTexto]?.(formattedValue);
                setErrors((prev) => ({ ...prev, [field]: error }));
            }
        };
        const onBlur = (field: string) => () => { // Função para lidar com o evento de perda de foco nos campos do formulário
            setTouched((prev) => ({ ...prev, [field]: true }));
            const error = validations[field as CampoTexto]?.(form[field as keyof LeadForm] as string);
            setErrors((prev) => ({ ...prev, [field]: error }));
        }
        const CAMPOS_TEXTO: { nome: CampoTexto; label: string; placeholder: string; type: string }[] = [
        { nome: 'nome', label: 'Nome Completo', placeholder: 'Ex: Leonardo Jacon', type: 'text' },
        { nome: 'email', label: 'E-mail', placeholder: 'Ex: LeonardoJacon@email.com', type: 'email' },
        { nome: 'telefone', label: 'Telefone', placeholder: 'Ex: (11) 99999-9999', type: 'text' }
    ];
        const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();
            if (isSubmitting){
                return;
            }
            const novosErros: Partial<Record<CampoTexto, string >> = {
                nome: validations.nome(form.nome),
                email: validations.email(form.email),
                telefone: validations.telefone(form.telefone)

            };
            setErrors(novosErros);
            setTouched({nome: true, email: true, telefone: true});
            if (Object.values(novosErros).some((error) => error)){
                setToast({msg:'Corrija os erros antes de enviar.',type:false});
                return;
            }
            if (!form.origem){
                setToast({msg:'Corrija os erros antes de enviar.',type:false});
                return;
            }
            setIsSubmitting(true)
            try{
                await createLead({...form, origem: form.origem});
                setToast({msg:'Lead foi criado.', type: true})
                setForm(empty);
                setErrors({});
                setTouched({});
            }
            catch (err){
                setToast({msg:err instanceof Error ? err.message : 'Erro inesperado.', type:false});
            }
            finally     {
                setIsSubmitting(false);
            }
        } // Função para lidar com o envio do formulário
    return (
        <div className={styles.container}>
            {toast && <Toast msg={toast.msg} type={toast.type} onClose={handleOnCloseToast} />}
            
            <button type="button" className={styles.backButton} onClick={() => navigate('/')}>
                ← Listar leads
            </button>
            
            <h1 className={styles.title}>Cadastrar Lead 🐇</h1>
            
            <form className={styles.form} onSubmit={handleSubmit}>
                {CAMPOS_TEXTO.map(({ nome, label, placeholder, type }) => {
                    const hasError = Boolean(touched[nome] && errors[nome]);
                    
                    return (
                        <div key={nome} className={styles.fieldGroup}>
                            <label className={styles.label}>{label}</label>
                            <input
                                type={type}
                                placeholder={placeholder}
                                value={form[nome]}
                                onChange={handleChange(nome)}
                                onBlur={onBlur(nome)}
                                /* Combinando classes dinamicamente */
                                className={`${styles.input} ${hasError ? styles.inputError : ''}`}
                            />
                            {hasError && (
                                <span className={styles.errorText}>{errors[nome]}</span>
                            )}
                        </div>
                    );
                })}

                <div className={styles.fieldGroup}>
                    <label htmlFor="Origem" className={styles.label}>Origem</label>
                    <select
                        id="Origem"
                        className={styles.select}
                        value={form.origem}
                        onChange={(e) => setForm({ ...form, origem: e.target.value as LeadOrigin })}
                    >
                        <option value="" disabled>Selecione a origem</option>
                        {Object.values(LEAD_ORIGINS).map((origem) => (
                            <option key={origem} value={origem}>{origem}</option>
                        ))}
                    </select>
                </div>

                <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                    {isSubmitting ? 'Cadastrando...' : 'Cadastrar'}
                </button>
            </form>
        </div>
    );
}