import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Check, Copy, Lock, LogIn, LogOut, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react';
import type { Locale } from '../data/portfolioData';
import {
  auth,
  deleteOwnerInquiry,
  fetchOwnerInquiries,
  isOwnerUser,
  signInOwnerWithGoogle,
  signOutOwner,
  updateOwnerInquiryStatus,
  type InquiryStatus,
  type StoredInquiry,
} from '../firebase';

export interface OwnerInboxModalProps {
  isOpen: boolean;
  locale: Locale;
  onClose: () => void;
}

export function OwnerInboxModal({ isOpen, locale, onClose }: OwnerInboxModalProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [loading, setLoading] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!authReady || !isOwnerUser(user)) {
      setInquiries([]);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    try {
      const list = await fetchOwnerInquiries();
      setInquiries(list);
    } catch {
      setErrorMessage(
        locale === 'pt'
          ? 'Não foi possível carregar as propostas salvas. Verifique suas permissões.'
          : 'Unable to load saved inquiries. Please verify account permissions.'
      );
    } finally {
      setLoading(false);
    }
  }, [authReady, locale, user]);

  useEffect(() => {
    if (isOpen && authReady && isOwnerUser(user)) {
      void loadInquiries();
    }
  }, [isOpen, authReady, user, loadInquiries]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredInquiries = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  if (!isOpen) return null;

  const ownerAuthorized = isOwnerUser(user);

  const handleSignIn = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    setErrorMessage(null);
    try {
      await signInOwnerWithGoogle();
    } catch {
      setErrorMessage(
        locale === 'pt'
          ? 'Autenticação cancelada ou indisponível.'
          : 'Sign-in was cancelled or unavailable.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      await signOutOwner();
      setInquiries([]);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setErrorMessage(null);
    try {
      await updateOwnerInquiryStatus(id, nextStatus);
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
      );
    } catch {
      setErrorMessage(
        locale === 'pt' ? 'Erro ao atualizar o status.' : 'Failed to update status.'
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (confirmDeleteId !== id) {
      setConfirmDeleteId(id);
      return;
    }

    setErrorMessage(null);
    try {
      await deleteOwnerInquiry(id);
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setErrorMessage(
        locale === 'pt' ? 'Erro ao excluir registro.' : 'Failed to delete inquiry.'
      );
    }
  };

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const formatTimestamp = (item: StoredInquiry): string => {
    if (!item.createdAt) return '—';
    try {
      return item.createdAt.toDate().toLocaleString(locale === 'pt' ? 'pt-BR' : 'en-US', {
        dateStyle: 'short',
        timeStyle: 'short',
      });
    } catch {
      return '—';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-inbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[32px] sm:rounded-[44px] border-2 border-[#EFEAFD] bg-[#0A0614] p-6 sm:p-8 md:p-10 text-[#EFEAFD]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFEAFD]/15">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#9D8FD6]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'pt' ? 'Acesso Restrito · Proprietário' : 'Restricted Owner Access'}</span>
            </p>
            <h2
              id="owner-inbox-title"
              className="hero-heading text-2xl sm:text-4xl font-black uppercase tracking-tight mt-1"
            >
              {locale === 'pt' ? 'Propostas Recebidas' : 'Proposal Inbox'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'pt' ? 'Fechar painel de propostas' : 'Close proposal inbox'}
            className="flex items-center justify-center w-11 h-11 rounded-full border border-[#EFEAFD]/40 text-[#EFEAFD] cursor-pointer transition-colors duration-200 hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {!authReady ? (
          <p className="py-12 text-center text-sm text-[#EFEAFD]/70">
            {locale === 'pt' ? 'Verificando sessão...' : 'Checking session...'}
          </p>
        ) : !user ? (
          <div className="py-12 flex flex-col items-center text-center gap-5">
            <Lock className="w-10 h-10 text-[#D4BFFF]" aria-hidden="true" />
            <p className="text-sm sm:text-base font-light text-[#EFEAFD]/80 max-w-md leading-relaxed">
              {locale === 'pt'
                ? 'Faça login com sua conta Google de administrador para consultar e gerenciar as propostas salvas no banco.'
                : 'Sign in with your administrator Google account to review and manage saved inquiries.'}
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              disabled={authBusy}
              className="contact-button-surface inline-flex items-center gap-2 rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-8 py-3.5 text-xs sm:text-sm cursor-pointer disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{locale === 'pt' ? 'Entrar com Google' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : !ownerAuthorized ? (
          <div className="py-10 flex flex-col items-center text-center gap-4">
            <p className="text-sm sm:text-base text-[#D4BFFF] max-w-md">
              {locale === 'pt'
                ? `A conta conectada (${user.email}) não tem permissão para visualizar propostas privadas.`
                : `The signed-in account (${user.email}) does not have permission to read private inquiries.`}
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={authBusy}
              className="inline-flex items-center gap-2 rounded-full border border-[#EFEAFD]/40 px-6 py-2.5 text-xs uppercase tracking-widest text-[#EFEAFD] hover:bg-[#EFEAFD]/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{locale === 'pt' ? 'Sair da Conta' : 'Sign Out'}</span>
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFEAFD]/12">
              <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#130B26] border border-[#EFEAFD]/15">
                {(['all', 'new', 'reviewed', 'replied'] as const).map((tab) => {
                  const labels: Record<'all' | InquiryStatus, string> =
                    locale === 'pt'
                      ? { all: 'Todas', new: 'Novas', reviewed: 'Em Análise', replied: 'Respondidas' }
                      : { all: 'All', new: 'New', reviewed: 'Reviewed', replied: 'Replied' };
                  const active = statusFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#D4BFFF] text-[#0A0614]'
                          : 'text-[#EFEAFD]/75 hover:text-[#EFEAFD]'
                      }`}
                    >
                      {labels[tab]}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadInquiries()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EFEAFD]/30 px-4 py-2 text-xs uppercase tracking-wider text-[#EFEAFD] hover:bg-[#EFEAFD]/10 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{locale === 'pt' ? 'Atualizar' : 'Refresh'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EFEAFD]/30 px-4 py-2 text-xs uppercase tracking-wider text-[#EFEAFD]/80 hover:bg-[#EFEAFD]/10 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{locale === 'pt' ? 'Sair' : 'Sign Out'}</span>
                </button>
              </div>
            </div>

            {errorMessage && (
              <p role="alert" className="rounded-xl border border-[#D4BFFF]/35 bg-[#130B26] px-4 py-2.5 text-xs text-[#D4BFFF]">
                {errorMessage}
              </p>
            )}

            {loading ? (
              <p className="py-10 text-center text-sm text-[#EFEAFD]/65">
                {locale === 'pt' ? 'Carregando propostas...' : 'Loading proposals...'}
              </p>
            ) : filteredInquiries.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#EFEAFD]/65">
                {locale === 'pt'
                  ? 'Nenhuma proposta encontrada neste filtro.'
                  : 'No inquiries found in this view.'}
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredInquiries.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[#EFEAFD]/18 bg-[#130B26] p-5 flex flex-col gap-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#9D8FD6] tabular-nums">
                          <span>{item.referenceId}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>{formatTimestamp(item)}</span>
                          <span aria-hidden="true" className="mx-1.5">
                            ·
                          </span>
                          <span>
                            {item.emailDispatched
                              ? locale === 'pt'
                                ? 'E-mail enviado'
                                : 'Email forwarded'
                              : locale === 'pt'
                                ? 'Somente banco'
                                : 'Database only'}
                          </span>
                        </p>
                        <h3 className="text-base sm:text-lg font-semibold text-[#EFEAFD] mt-1">
                          {item.name} — {item.projectType}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={locale === 'pt' ? 'Status da proposta' : 'Inquiry status'}
                          value={item.status}
                          onChange={(e) =>
                            void handleStatusChange(item.id, e.target.value as InquiryStatus)
                          }
                          className="rounded-xl border border-[#EFEAFD]/25 bg-[#0A0614] px-3 py-1.5 text-xs text-[#EFEAFD] focus:border-[#D4BFFF] focus:outline-none"
                        >
                          <option value="new">{locale === 'pt' ? 'Nova' : 'New'}</option>
                          <option value="reviewed">
                            {locale === 'pt' ? 'Em análise' : 'Reviewed'}
                          </option>
                          <option value="replied">
                            {locale === 'pt' ? 'Respondida' : 'Replied'}
                          </option>
                        </select>

                        <button
                          type="button"
                          onClick={() => void handleDelete(item.id)}
                          aria-label={
                            confirmDeleteId === item.id
                              ? locale === 'pt'
                                ? 'Confirmar exclusão'
                                : 'Confirm delete'
                              : locale === 'pt'
                                ? 'Excluir proposta'
                                : 'Delete inquiry'
                          }
                          className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs cursor-pointer transition-colors ${
                            confirmDeleteId === item.id
                              ? 'border-[#D4BFFF] bg-[#D4BFFF] text-[#0A0614] font-medium'
                              : 'border-[#EFEAFD]/25 text-[#EFEAFD]/75 hover:bg-[#EFEAFD]/10'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {confirmDeleteId === item.id && (
                            <span>{locale === 'pt' ? 'Confirmar' : 'Confirm'}</span>
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[#EFEAFD]/85 whitespace-pre-wrap leading-relaxed">
                      {item.message}
                    </p>

                    <div className="pt-2 border-t border-[#EFEAFD]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="text-[#D4BFFF]">{item.email}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopyEmail(item.id, item.email)}
                        className="inline-flex items-center gap-1.5 text-[#EFEAFD]/80 hover:text-[#D4BFFF] cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{locale === 'pt' ? 'Copiado' : 'Copied'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{locale === 'pt' ? 'Copiar e-mail' : 'Copy email'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
