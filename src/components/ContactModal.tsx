import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Lock, ShieldCheck, X } from 'lucide-react';
import type { Locale } from '../data/portfolioData';
import { saveInquiryToFirestore } from '../firebase';
import { validateContactForm } from '../utils/portfolioMath';
import { stripControlChars } from '../utils/security';

export interface ContactModalProps {
  isOpen: boolean;
  locale: Locale;
  initialMessage?: string;
  initialProjectType?: string;
  onClose: () => void;
}

interface SubmissionReceipt {
  referenceId: string;
  maskedEmail: string;
  projectType: string;
  savedInDb: boolean;
  emailDelivered: boolean;
}

export function ContactModal({
  isOpen,
  locale,
  initialMessage = '',
  initialProjectType = '',
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState('Landing Pages de Alta Conversão');
  const [message, setMessage] = useState('');
  const [honeypotWebsite, setHoneypotWebsite] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'message', string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [channelBusy, setChannelBusy] = useState(false);

  const formOpenedAtRef = useRef<number>(Date.now());
  const lastFingerprintRef = useRef<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      formOpenedAtRef.current = Date.now();
      setServerError(null);
      if (initialMessage) {
        setMessage(stripControlChars(initialMessage, true));
      }
      if (initialProjectType) {
        setProjectType(initialProjectType);
      }
    }
  }, [isOpen, initialMessage, initialProjectType]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || cooldownSeconds > 0) return;

    setServerError(null);
    const cleanName = stripControlChars(name, false);
    const cleanEmail = stripControlChars(email, false);
    const cleanMessage = stripControlChars(message, true);

    const validation = validateContactForm(
      { name: cleanName, email: cleanEmail, projectType, message: cleanMessage },
      locale
    );
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const clientFingerprint = `${cleanEmail.toLowerCase()}|${projectType}|${cleanMessage.trim().toLowerCase()}`;
    if (lastFingerprintRef.current === clientFingerprint) {
      setServerError(
        locale === 'pt'
          ? 'Esta proposta já foi enviada. Aguarde antes de reenviar o mesmo conteúdo.'
          : 'This inquiry was already sent. Please wait before submitting the same brief again.'
      );
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'SousaDev-Web',
        },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          projectType,
          message: cleanMessage,
          website: honeypotWebsite,
          formOpenedAt: formOpenedAtRef.current,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        referenceId?: string;
        maskedEmail?: string;
        emailDelivered?: boolean;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        error?: string;
        sanitized?: {
          name: string;
          email: string;
          projectType: string;
          message: string;
        };
      };

      if (!response.ok || !payload.ok) {
        if (response.status === 429) {
          const waitSecs = payload.retryAfterSeconds ?? 30;
          setCooldownSeconds(waitSecs);
          setServerError(
            locale === 'pt'
              ? `Muitas requisições em sequência. Por segurança, aguarde ${waitSecs}s antes de tentar novamente.`
              : `Too many repeated requests. Please wait ${waitSecs}s before trying again.`
          );
        } else if (response.status === 409 || payload.code === 'DUPLICATE_SUBMISSION') {
          setServerError(
            locale === 'pt'
              ? 'Envio duplicado bloqueado por segurança. Aguarde antes de reenviar.'
              : 'Duplicate submission blocked. Please wait before sending again.'
          );
        } else {
          setServerError(
            locale === 'pt'
              ? 'Não foi possível validar o envio. Verifique os campos e tente novamente.'
              : 'Unable to validate submission. Please review your fields and try again.'
          );
        }
        return;
      }

      const refId = payload.referenceId ?? `SD-${Date.now().toString(16).toUpperCase()}`;
      const recordData = payload.sanitized ?? {
        name: cleanName,
        email: cleanEmail.toLowerCase(),
        projectType,
        message: cleanMessage,
      };

      let savedInDb = false;
      try {
        await saveInquiryToFirestore({
          referenceId: refId,
          name: recordData.name,
          email: recordData.email,
          projectType: recordData.projectType,
          message: recordData.message,
          locale,
          emailDispatched: Boolean(payload.emailDelivered),
        });
        savedInDb = true;
      } catch {
        savedInDb = false;
      }

      lastFingerprintRef.current = clientFingerprint;
      setCooldownSeconds(payload.cooldownSeconds ?? 30);
      setReceipt({
        referenceId: refId,
        maskedEmail: payload.maskedEmail ?? '***',
        projectType: recordData.projectType,
        savedInDb,
        emailDelivered: Boolean(payload.emailDelivered),
      });

      // Clear visitor PII from component memory immediately after protected dispatch
      setName('');
      setEmail('');
      setMessage('');
      setHoneypotWebsite('');
    } catch {
      setServerError(
        locale === 'pt'
          ? 'Falha de conexão com o servidor seguro. Tente novamente em instantes.'
          : 'Secure connection failed. Please try again in a moment.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevealOrCopyChannel = async () => {
    if (channelBusy) return;
    setChannelBusy(true);
    try {
      let targetEmail = revealedEmail;
      if (!targetEmail) {
        const res = await fetch('/api/contact-channel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'SousaDev-Web',
          },
          body: JSON.stringify({}),
        });
        if (!res.ok) {
          setServerError(
            locale === 'pt'
              ? 'Aguarde alguns segundos antes de solicitar o canal direto novamente.'
              : 'Please wait a few seconds before requesting the direct channel again.'
          );
          return;
        }
        const data = (await res.json()) as { ok?: boolean; email?: string };
        if (data.ok && data.email) {
          targetEmail = data.email;
          setRevealedEmail(targetEmail);
        }
      }

      if (targetEmail && navigator.clipboard) {
        await navigator.clipboard.writeText(targetEmail);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2500);
      }
    } catch {
      setCopiedEmail(false);
    } finally {
      setChannelBusy(false);
    }
  };

  const handleResetAndClose = () => {
    setReceipt(null);
    setName('');
    setEmail('');
    setMessage('');
    setHoneypotWebsite('');
    setErrors({});
    setServerError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-[24px] sm:rounded-[40px] border-2 border-[#EFEAFD] bg-[#0A0614] p-5 sm:p-8 md:p-10 text-[#EFEAFD]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFEAFD]/15">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#9D8FD6]">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                SousaDev · {locale === 'pt' ? 'Contato Protegido' : 'Protected Channel'}
              </span>
            </p>
            <h2
              id="contact-modal-title"
              className="hero-heading text-3xl sm:text-4xl font-black uppercase tracking-tight mt-1"
            >
              {locale === 'pt' ? 'Vamos Conversar' : "Let's Talk"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'pt' ? 'Fechar formulário de contato' : 'Close contact dialog'}
            className="flex items-center justify-center w-11 h-11 rounded-full border border-[#EFEAFD]/40 text-[#EFEAFD] cursor-pointer transition-colors duration-200 hover:bg-[#EFEAFD]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4BFFF] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#EFEAFD]/80">
          <span className="inline-flex items-center gap-1.5 text-[#EFEAFD]/70">
            <Lock className="w-3.5 h-3.5 text-[#9D8FD6]" aria-hidden="true" />
            <span>
              {revealedEmail
                ? revealedEmail
                : locale === 'pt'
                  ? 'Canal direto protegido contra bots'
                  : 'Direct channel shielded from scrapers'}
            </span>
          </span>

          <button
            type="button"
            onClick={handleRevealOrCopyChannel}
            disabled={channelBusy}
            className="inline-flex items-center gap-1.5 text-[#D4BFFF] cursor-pointer hover:opacity-80 disabled:opacity-50"
          >
            {copiedEmail ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{locale === 'pt' ? 'E-mail copiado' : 'Email copied'}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {revealedEmail
                    ? locale === 'pt'
                      ? 'Copiar e-mail'
                      : 'Copy email'
                    : locale === 'pt'
                      ? 'Revelar e copiar e-mail'
                      : 'Reveal & copy email'}
                </span>
              </>
            )}
          </button>
        </div>

        {receipt ? (
          <div className="py-8 flex flex-col items-center text-center gap-4">
            <CheckCircle2 className="w-12 h-12 text-[#D4BFFF]" aria-hidden="true" />
            <h3 className="text-2xl font-semibold uppercase tracking-wide text-[#EFEAFD]">
              {locale === 'pt' ? 'Proposta Registrada' : 'Inquiry Recorded'}
            </h3>
            <p className="text-base font-light text-[#EFEAFD]/80 max-w-md leading-relaxed">
              {locale === 'pt'
                ? `Protocolo ${receipt.referenceId} para ${receipt.projectType} (${receipt.maskedEmail}). ${
                    receipt.savedInDb
                      ? 'Sua proposta foi salva com segurança no banco de dados'
                      : 'Sua proposta foi registrada com segurança'
                  }${
                    receipt.emailDelivered ? ' e encaminhada para o e-mail de atendimento.' : '.'
                  } Os campos foram limpos desta tela.`
                : `Reference ${receipt.referenceId} for ${receipt.projectType} (${receipt.maskedEmail}). ${
                    receipt.savedInDb
                      ? 'Your proposal has been securely saved to the database'
                      : 'Your proposal has been securely registered'
                  }${
                    receipt.emailDelivered ? ' and forwarded by email.' : '.'
                  } Fields have been cleared from this view.`}
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="contact-button-surface rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-8 py-3 text-xs sm:text-sm cursor-pointer"
              >
                {locale === 'pt' ? 'Voltar ao Portfólio' : 'Back to Portfolio'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col gap-4">
            {/* Honeypot trap invisible to humans, blocks automated spam bots */}
            <div className="absolute -left-[9999px] opacity-0 pointer-events-none" aria-hidden="true">
              <label htmlFor="contact-company-site">Website</label>
              <input
                id="contact-company-site"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypotWebsite}
                onChange={(e) => setHoneypotWebsite(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-name" className="text-xs uppercase tracking-widest text-[#EFEAFD]/80">
                {locale === 'pt' ? 'Seu Nome' : 'Your Name'}
              </label>
              <input
                id="contact-name"
                type="text"
                maxLength={80}
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Carlos Sousa"
                className="w-full rounded-2xl border border-[#EFEAFD]/30 bg-[#130B26] px-4 py-3 text-base text-[#EFEAFD] placeholder:text-[#EFEAFD]/35 focus:border-[#D4BFFF] focus:outline-none"
              />
              {errors.name && (
                <p className="text-xs text-[#D4BFFF]" role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-email" className="text-xs uppercase tracking-widest text-[#EFEAFD]/80">
                {locale === 'pt' ? 'E-mail' : 'Email Address'}
              </label>
              <input
                id="contact-email"
                type="email"
                maxLength={120}
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="nome@empresa.com"
                className="w-full rounded-2xl border border-[#EFEAFD]/30 bg-[#130B26] px-4 py-3 text-base text-[#EFEAFD] placeholder:text-[#EFEAFD]/35 focus:border-[#D4BFFF] focus:outline-none"
              />
              {errors.email && (
                <p className="text-xs text-[#D4BFFF]" role="alert">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-service" className="text-xs uppercase tracking-widest text-[#EFEAFD]/80">
                {locale === 'pt' ? 'Solução de Interesse' : 'Solution Focus'}
              </label>
              <select
                id="contact-service"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="w-full rounded-2xl border border-[#EFEAFD]/30 bg-[#130B26] px-4 py-3 text-base text-[#EFEAFD] focus:border-[#D4BFFF] focus:outline-none"
              >
                <option value="Landing Pages de Alta Conversão">
                  01. Landing Pages de Alta Conversão
                </option>
                <option value="Site Corporativo & Institucional">
                  02. Site Corporativo &amp; Institucional
                </option>
                <option value="Site de Vendas para Loja de Carros">
                  03. Site de Vendas para Loja de Carros
                </option>
                <option value="Loja Online (Moda, Roupas & Varejo)">
                  04. Loja Online (Moda, Roupas &amp; Varejo)
                </option>
                <option value="Sistema de Orçamentos & Propostas">
                  05. Sistema de Orçamentos &amp; Propostas
                </option>
                <option value="Sistema de Ponto Eletrônico (Apenas Ponto)">
                  06. Sistema de Ponto Eletrônico (Apenas Ponto)
                </option>
                <option value="Sistema de Controle de Escalas (Apenas Escala)">
                  07. Sistema de Controle de Escalas (Apenas Escala)
                </option>
                <option value="CRM WhatsApp & Atendimento (Marca Própria)">
                  08. CRM WhatsApp &amp; Atendimento (Marca Própria)
                </option>
                <option value="Sistema Tributário & Adequação Fiscal (IBS/CBS · SIFEN)">
                  09. Sistema Tributário &amp; Adequação Fiscal (IBS/CBS · SIFEN)
                </option>
                <option value="ERP Próprio Modular (Estoque, Financeiro & Vendas)">
                  10. ERP Próprio Modular (Estoque, Financeiro &amp; Vendas)
                </option>
                <option value="Plataforma Web & API Corporativa Sob Medida">
                  11. Plataforma Web &amp; API Corporativa Sob Medida
                </option>
                <option value="Aplicativo Móvel iOS & Android">
                  12. Aplicativo Móvel iOS &amp; Android
                </option>
                <option value="Consultoria & Arquitetura de Software">
                  {locale === 'pt'
                    ? 'Consultoria & Arquitetura de Software'
                    : 'Consulting & Software Architecture'}
                </option>
                <option value="Network / Parceria">
                  {locale === 'pt' ? 'Network / Parceria' : 'Networking / Partnership'}
                </option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-message" className="text-xs uppercase tracking-widest text-[#EFEAFD]/80">
                {locale === 'pt' ? 'Resumo do Projeto' : 'Project Brief'}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                maxLength={2000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder={
                  locale === 'pt'
                    ? 'Conte sobre prazo, regras fiscais ou funcionalidades desejadas...'
                    : 'Tell us about your timeline, technical requirements, and goals...'
                }
                className="w-full rounded-2xl border border-[#EFEAFD]/30 bg-[#130B26] px-4 py-3 text-base text-[#EFEAFD] placeholder:text-[#EFEAFD]/35 focus:border-[#D4BFFF] focus:outline-none resize-none"
              />
              {errors.message && (
                <p className="text-xs text-[#D4BFFF]" role="alert">
                  {errors.message}
                </p>
              )}
            </div>

            {serverError && (
              <p
                role="alert"
                className="rounded-xl border border-[#D4BFFF]/35 bg-[#130B26] px-4 py-2.5 text-xs text-[#D4BFFF]"
              >
                {serverError}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-[11px] text-[#EFEAFD]/55">
                {cooldownSeconds > 0
                  ? locale === 'pt'
                    ? `Aguarde ${cooldownSeconds}s`
                    : `Wait ${cooldownSeconds}s`
                  : locale === 'pt'
                    ? 'Envio validado e protegido'
                    : 'Rate-limited & encrypted'}
              </span>

              <button
                type="submit"
                disabled={isSubmitting || cooldownSeconds > 0}
                className="contact-button-surface rounded-full text-[#0A0614] font-medium uppercase tracking-widest px-8 py-3.5 text-xs sm:text-sm cursor-pointer transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? locale === 'pt'
                    ? 'Enviando...'
                    : 'Sending...'
                  : cooldownSeconds > 0
                    ? `${locale === 'pt' ? 'Aguarde' : 'Wait'} (${cooldownSeconds}s)`
                    : locale === 'pt'
                      ? 'Enviar Proposta'
                      : 'Send Message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
