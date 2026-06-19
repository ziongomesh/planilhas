// frontend/src/pages/ClientesBypass.jsx
import { useEffect, useState } from 'react';

const API = '/api/clients-bypass';
const VERSIONS = ['BYPASS_BASIC','BYPASS_PRO','BYPASS_ENTERPRISE','BYPASS_CUSTOM'];
const STATUS   = ['ATIVO','INATIVO','SUSPENSO'];

const empty = {
  name:'', username:'', email:'', phone:'', document:'',
  software_version:'BYPASS_BASIC', plan_value:0, due_date:'',
  status:'ATIVO', notes:''
};

export default function ClientesBypass() {
  const [list, setList]   = useState([]);
  const [q, setQ]         = useState('');
  const [open, setOpen]   = useState(false);
  const [form, setForm]   = useState(empty);
  const [editId, setEditId] = useState(null);

  const load = async () => {
    const r = await fetch(`${API}?q=${encodeURIComponent(q)}`);
    setList(await r.json());
  };
  useEffect(() => { load(); }, []);

  const openNew  = () => { setForm(empty); setEditId(null); setOpen(true); };
  const openEdit = (c) => {
    setForm({ ...empty, ...c, due_date: c.due_date?.slice(0,10) || '' });
    setEditId(c.id); setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const method = editId ? 'PUT' : 'POST';
    const url    = editId ? `${API}/${editId}` : API;
    const r = await fetch(url, {
      method,
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify(form)
    });
    if (!r.ok) { alert('Erro ao salvar'); return; }
    setOpen(false); load();
  };

  const remove = async (id) => {
    if (!confirm('Excluir este cliente bypass?')) return;
    await fetch(`${API}/${id}`, { method:'DELETE' });
    load();
  };

  const onChange = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div style={{ padding: 24 }}>
      <h1>Clientes Bypass</h1>

      <div style={{ display:'flex', gap:8, margin:'12px 0' }}>
        <input
          placeholder="Buscar por nome, usuário ou e-mail"
          value={q} onChange={e=>setQ(e.target.value)}
          onKeyDown={e=>e.key==='Enter' && load()}
          style={{ flex:1, padding:8 }}
        />
        <button onClick={load}>Buscar</button>
        <button onClick={openNew}>+ Novo cliente</button>
      </div>

      <table width="100%" cellPadding="8" style={{ borderCollapse:'collapse' }}>
        <thead>
          <tr style={{ background:'#f3f4f6', textAlign:'left' }}>
            <th>Nome</th><th>Usuário</th><th>Versão</th>
            <th>Valor</th><th>Vencimento</th><th>Status</th><th></th>
          </tr>
        </thead>
        <tbody>
          {list.map(c => (
            <tr key={c.id} style={{ borderTop:'1px solid #e5e7eb' }}>
              <td>{c.name}</td>
              <td>{c.username}</td>
              <td>{c.software_version}</td>
              <td>R$ {Number(c.plan_value).toFixed(2)}</td>
              <td>{c.due_date?.slice(0,10) || '-'}</td>
              <td>{c.status}</td>
              <td>
                <button onClick={()=>openEdit(c)}>Editar</button>{' '}
                <button onClick={()=>remove(c.id)} style={{ color:'red' }}>Excluir</button>
              </td>
            </tr>
          ))}
          {!list.length && <tr><td colSpan="7" align="center">Nenhum cliente cadastrado</td></tr>}
        </tbody>
      </table>

      {open && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,.4)',
          display:'flex', alignItems:'center', justifyContent:'center'
        }}>
          <form onSubmit={save} style={{
            background:'#fff', padding:24, borderRadius:8, width:520, maxHeight:'90vh', overflow:'auto'
          }}>
            <h2>{editId ? 'Editar' : 'Novo'} Cliente Bypass</h2>

            <Field label="Nome*"><input required value={form.name} onChange={onChange('name')} /></Field>
            <Field label="Usuário*"><input required value={form.username} onChange={onChange('username')} /></Field>
            <Field label="E-mail"><input type="email" value={form.email||''} onChange={onChange('email')} /></Field>
            <Field label="Telefone"><input value={form.phone||''} onChange={onChange('phone')} /></Field>
            <Field label="Documento"><input value={form.document||''} onChange={onChange('document')} /></Field>

            <Field label="Versão do software">
              <select value={form.software_version} onChange={onChange('software_version')}>
                {VERSIONS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>

            <Field label="Valor do plano">
              <input type="number" step="0.01" value={form.plan_value} onChange={onChange('plan_value')} />
            </Field>
            <Field label="Vencimento">
              <input type="date" value={form.due_date||''} onChange={onChange('due_date')} />
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={onChange('status')}>
                {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Observações">
              <textarea rows="3" value={form.notes||''} onChange={onChange('notes')} />
            </Field>

            <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:12 }}>
              <button type="button" onClick={()=>setOpen(false)}>Cancelar</button>
              <button type="submit">Salvar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={{ display:'block', margin:'8px 0' }}>
      <div style={{ fontSize:12, color:'#555' }}>{label}</div>
      <div>{children}</div>
    </label>
  );
}
